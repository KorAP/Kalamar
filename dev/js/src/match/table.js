/**
 * Table representation of token-based
 * annotations of a match.
 */
"use strict";

define([
  'match/querycreator',
  'match/infolayer',
  "util"
], function (matchQueryCreator, infoLayerClass) {

  /*
   * TODO:
   *   Create base object for all matchinfo classes!
   * TODO:
   *   Rename to match/annotationtable
   */
  const _TermRE = new RegExp("^(?:([^\/]+?)\/)?([^:]+?):(.+?)$");
  const d = document;
  const notinindexSuffix = "_NOTININDEX";
 
  return {

    /**
     * Create new table view for a match
     * based on a snippet string.
     */
    create : function (snippet) {
      return Object.create(this)._init(snippet);
    },

    // Initialize table based on snippet
    _init : function (snippet) {

      // Create html for traversal
      const html = d.createElement("div");
      const t = this;
      html.innerHTML = snippet;
      
      t._pos     = 0;
      t._token   = [];
      t._offsets = [];
      t._textOffset = 0;
      t._anno    = [];
      t._mark    = [];
      t._markE   = undefined;
      t._cutted  = [];
      t._info    = [];
      t._foundry = {};
      t._layer   = {};

      // TEMPORARY WORKAROUND: foundry/layer rows to hide
      t._hidden  = (d.body.getAttribute('data-hide-annotation-rows') || '').split(/\s*,\s*/);
    
      // Parse the snippet
      t._parse(html.childNodes, false);      

      html.innerHTML = '';
      return t;
    },


    // TODO: Destroy match!
    destroy : function () {
      this._matchCreator = undefined;
    },


    /**
     * Length of the table (columns),
     * aka the number of tokens
     * in the snippet.
     */
    length : function () {
      return this._pos;
    },


    /**
     * Move the viewport to the match
     */
    toMark : function () {
      if (this._markE === undefined)
        return;
      this._markE.scrollIntoView({
        inline: "start",
        block: "nearest"
      });
    },
    

    /**
     * Get the token in the snippet
     * At a given position.
     *
     * @param pos
     */
    getToken : function (pos) {
      if (pos === undefined)
        return this._token;
      return this._token[pos];
    },


    /**
     * Get the annotation of a token
     * in the snippet based on the position,
     * the foundry, and the layer.
     *
     * @param pos
     * @param foundry
     * @param layer
     */
    getValue : function (pos, foundry, layer) {
      return this._info[pos][foundry + '/' + layer]
    },


    // Parse the snippet
    _parse : function (children, mark) {

      // Get all children
      children.forEach(function(c) {
        const t = this;

        // Create object on position unless it exists
        if (t._info[t._pos] === undefined) {
          t._info[t._pos] = {};
          t._anno[t._pos] = false;
        };

        // Store at position in foundry/layer as array
        const found = t._info[t._pos];

        // Element with title
        if (c.nodeType === 1) {
          let newMark = mark;

          if (c.tagName === 'MARK') {
            newMark = true;
          }

          else if (c.hasAttribute("title") &&
              _TermRE.exec(c.getAttribute("title"))) {

            // Fill position with info
            let foundry, layer, value;
            if (RegExp.$2) {
              foundry = RegExp.$1;
              layer   = RegExp.$2;
            }
            else {
              foundry = "base";
              layer   = RegExp.$1
            };

            value = RegExp.$3;

            // TEMPORARY WORKAROUND: skip hidden rows
            if (t._hidden.includes(foundry + "/" + layer)) {
              t._parse(c.childNodes, newMark);
              return;
            };

	    if (c.classList.contains("notinindex")) {
	      value += notinindexSuffix;
	    };
	    
            if (found[foundry + "/" + layer] === undefined) {
              found[foundry + "/" + layer] = [value];
            }
            else {
              // if (found[foundry + "/" + layer].indexOf(value) === -1) {
              if (!found[foundry + "/" + layer].includes(value)) {
                // Push value to foundry/layer at correct position
                found[foundry + "/" + layer].push(value);
              };
            }

            // Set foundry
            if (t._foundry[foundry] === undefined)
              t._foundry[foundry] = {};
            t._foundry[foundry][layer] = 1;

            // Set layer
            if (t._layer[layer] === undefined)
              t._layer[layer] = {};
            t._layer[layer][foundry] = 1;

            t._anno[t._pos] = true;
          }

          // The current position marks a cut
          else if (c.hasAttribute("class") && c.getAttribute("class") == "cutted") {
            t._cutted.push(t._pos);
            t._token[t._pos++] = "";            
          }

          // depth search
          if (c.hasChildNodes())
            t._parse(c.childNodes, newMark);
        }

        // Leaf node
        // store string on position and go to next string
        else if (c.nodeType === 3) {
          const text = c.nodeValue;
          const start = t._textOffset;
          // Krill's primary-data offsets count Unicode code points, not
          // JavaScript (or Java) UTF-16 code units.
          const length = Array.from(text).length;
          t._textOffset += length;
          if (!c.nodeValue.match(/^\s+$/)) {
            t._offsets[t._pos] = [
              start + length - Array.from(text.trimStart()).length,
              start + Array.from(text.trimEnd()).length
            ];
            t._mark[t._pos] = mark ? true : false;
            t._token[t._pos++] = c.nodeValue;
          };
        };
      }, this);

      delete this._info[this._pos];
    },

    /**
     * Align indexed span offsets with the token snippet using the search hit.
     * The two responses may contain different amounts of surrounding context.
     */
    addSpanView : function (view, layer) {
      if (!view || typeof view.text !== 'string' ||
          !Number.isInteger(view.matchStart) || !Array.isArray(view.spans))
        return;

      const anchorIndex = this._mark.indexOf(true);
      const anchor = this._offsets[anchorIndex];
      if (!anchor)
        return;

      const text = Array.from(view.text);
      const shift = view.matchStart - anchor[0];
      const columns = this._offsets.map((range, index) => {
        const start = range[0] + shift;
        const end = range[1] + shift;
        if (start >= 0 && end <= text.length &&
            text.slice(start, end).join('') === this._token[index].trim())
          return [start, end];
      });
      if (!columns[anchorIndex])
        return;

      const firstOffset = columns.find(Boolean)[0];
      const lastOffset = columns.slice().reverse().find(Boolean)[1];
      const byLayer = new Map();
      for (const span of view.spans) {
        if (!span || typeof span.layer !== 'string' || typeof span.label !== 'string' ||
            !Number.isInteger(span.start) || !Number.isInteger(span.end) || span.start >= span.end ||
            !span.layer.endsWith('/' + layer) || this._hidden.includes(span.layer) ||
            (layer === 's' && span.label !== 's'))
          continue;

        const covered = [];
        columns.forEach((range, index) => {
          if (range && span.start < range[1] && span.end > range[0])
            covered.push(index);
        });
        if (!covered.length)
          continue;
        const start = covered[0];
        const end = covered[covered.length - 1] + 1;
        // A non-text column or an offset mismatch must not become a span cell.
        if (end - start !== covered.length)
          continue;

        if (!byLayer.has(span.layer))
          byLayer.set(span.layer, []);
        byLayer.get(span.layer).push({
          start: start, end: end, label: span.label,
          continuesLeft: span.start < firstOffset,
          continuesRight: span.end > lastOffset
        });
      }

      for (const [key, spans] of byLayer)
        this._addSpanRows(key, spans);
    },

    _addSpanRows : function (key, spans) {
      const table = this.element().querySelector('table');
      if (!this._spanBody) {
        this._spanBody = d.createElement('tbody');
        this._spanBody.className = 'span-annotations';
        table.appendChild(this._spanBody);
      }

      // Put overlapping annotations on separate rows. Adjacent spans always
      // have their own cells, even when their labels are identical.
      const lanes = [];
      spans.sort((a, b) => a.start - b.start || b.end - a.end);
      for (const span of spans) {
        let lane = lanes.find(row => row[row.length - 1].end <= span.start);
        if (!lane) {
          lane = [];
          lanes.push(lane);
        }
        lane.push(span);
      }

      const [foundry, layer] = key.split('/');
      const order = infoLayerClass.tableSpanOrder(layer) + ':' + key;
      const next = [...this._spanBody.rows].find(row => row.dataset.spanOrder > order);
      for (const lane of lanes) {
        const row = d.createElement('tr');
        row.className = 'span-row';
        row.dataset.spanOrder = order;
        row.addE('th').addT(foundry);
        row.addE('th').addT('<' + layer + '>');
        let position = 0;
        const gap = end => {
          if (end > position) {
            const cell = row.addE('td');
            cell.className = 'span-gap';
            cell.colSpan = end - position;
          }
        };
        for (const span of lane) {
          gap(span.start);
          const cell = row.addE('td');
          cell.className = 'span-annotation';
          cell.colSpan = span.end - span.start;
          cell.dataset.spanStart = span.start;
          cell.dataset.spanEnd = span.end;
          cell.dataset.spanLayer = key;
          cell.dataset.spanValue = span.label;
          cell.title = key + '=' + span.label;
          cell.classList.toggle('continues-left', span.continuesLeft);
          cell.classList.toggle('continues-right', span.continuesRight);
          const button = cell.addE('button');
          button.type = 'button';
          button.setAttribute('aria-pressed', 'false');
          button.addE('span').addT(span.label);
          position = span.end;
        }
        gap(this.length());
        this._spanBody.insertBefore(row, next || null);
      }
    },


    /**
     * Get HTML table view of annotations.
     */
    element : function () {
      if (this._el !== undefined)
        return this._el;

      // First the legend table
      const wrap = d.createElement('div');

      const table = wrap.addE('table');

      this._el = wrap;

      // Single row in head
      let tr = table.addE('thead').addE('tr');

      const ah = KorAP.annotationHelper || { "getDesc" : function () {}};
      
      // Add cell to row
      const addCell = function (type, key, value) {        
        const c = this.addE(type);

        if (value === undefined)
          return c;

        if (key && value instanceof Array && value[1] !== undefined) {

          // There are multiple values to add
          c.classList.add('matchkeyvalues');

          let e, anno;
          value.forEach(function(v) {

            e = c.addE('div');

	    if (v.endsWith(notinindexSuffix)) {
	      v = v.slice(0, -11);
	      e.classList.add("notinindex");
	    };
	    
            e.addT(v);

            anno = ah.getDesc(key, v);

            if (anno)
              e.setAttribute("title", anno);
          });
        }

        else {

          if (value instanceof Array)
            value = value[0];

	  if (value.endsWith(notinindexSuffix)) {
	    value = value.slice(0, -11);
	    c.classList.add("notinindex");
	  };
	  
          c.addT(value);

          // Add tooltip
          const anno = ah.getDesc(key, value);
          if (anno)
            c.setAttribute("title", anno);
        };

        return c;
      };

      tr.addCell = addCell;

      // Add header information
      tr.addCell('th', undefined, 'Foundry');
      tr.addCell('th', undefined, 'Layer');

      // Add tokens
      Object.keys(this._token).forEach(function(i) {
        const surface = this.getToken(i);
        const c = tr.addCell('th', undefined, surface);
        if (this._mark[i]) {
          c.classList.add('mark');
          if (this._markE === undefined) {
            this._markE = c;
          };
        }
        else if (this._cutted[0] == i || this._cutted[1] == i) {
          c.classList.add('cutted');
        };

        if (!this._anno[i]) {
          c.classList.add('no-anno');
        };
        
        // In case the title is very long - add a title attribute
        if (surface.length > 20) {
          c.setAttribute("title", surface)
        }
      }, this);
      
      const tbody = table.addE('tbody');

      let layerList, key, v, value, cell;
      
      Object.keys(this._foundry).sort().forEach(function(foundry) {
        let layerList =
            Object.keys(this._foundry[foundry]).sort();

        layerList.forEach(function(layer) {

          tr = tbody.addE('tr');
          tr.setAttribute('tabindex', 0);
          tr.addCell = addCell;
          tr.addCell('th', undefined, foundry);
          tr.addCell('th', undefined, layer);

          key = foundry + '/' + layer + '=';

          for (v = 0; v < this.length(); v++) {

            // Get the cell value
            value = this.getValue(v, foundry, layer);

            // Add cell to row
            cell = tr.addCell(
              'td',
              key,
              value 
            );

            if (this._mark[v]) {
              cell.classList.add('mark');
            };

            if (value === undefined && this._anno[v]) {
              cell.classList.add("not-empty");
            };
          };
        }, this);
      }, this);
      
      // Add query creator
      this._matchCreator = matchQueryCreator.create(this._el);
      
      return this._el;
    },
  };
});
