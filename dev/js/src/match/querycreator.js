/**
 * QueryCreator for Kalamar.
 * This creates a Poliqarp/CQP query by using the
 * annotation table.
 *
 * @author Nils Diewald
 */
"use strict";

define(['util', 'match/queryutil'], function (_, queryUtil) {

  /*
   * TODO:
   *   Cache foundry and layer information per row.
   * TODO:
   *   Or-Groups are no longer in use.
   * TODO:
   *   Make language and input fields snigletons!
   */
  const loc = KorAP.Locale;
  loc.NEW_QUERY = loc.NEW_QUERY || 'New Query';

  function _getAnnotation (prefix, target) {
    // Only morphological annotations have key:value syntax. A colon in
    // other layers (e.g. a lemma) is part of the literal annotation.
    const type = prefix.endsWith('/m=') ? 'term' : 'literal';

    // Complex annotation
    if (target.childNodes.length > 1) {
      let orGroup = [];

      // Iterate over alternative annotations
      target.childNodes.forEach(function (item) {
        if (item.nodeType === 3)
          orGroup.push(prefix + queryUtil.literal(item.data, type));
      });
      return '(' + orGroup.sort().join(' | ') + ')';
    }

    // Simple annotation
    else {
      const value = target.textContent;
      if (value === '')
        return '';

      return prefix + queryUtil.literal(value, type);
    };
  };

  // Compose selected token and span intervals. Nested selections constrain the
  // enclosing span; disjoint selections form a sequence with token gaps.
  function _sequence (items) {
    const remaining = items.slice().sort((a, b) => a.start - b.start || b.end - a.end);
    const sequence = [];
    while (remaining.length) {
      const item = remaining.shift();
      let query = item.query;
      const children = [];
      for (let i = remaining.length - 1; i >= 0; i--) {
        if (remaining[i].end <= item.end)
          children.push(remaining.splice(i, 1)[0]);
      }
      if (children.length)
        query = 'contains(' + query + ', ' + _sequence(children) + ')';

      const last = sequence[sequence.length - 1];
      if (last && last.end > item.start) {
        last.query = 'overlaps(' + last.query + ', ' + query + ')';
        last.end = Math.max(last.end, item.end);
      }
      else {
        sequence.push({start: item.start, end: item.end, query: query});
      }
    }

    return queryUtil.join(sequence);
  }

  return {

    /**
     * Constructor
     */
    create : function (matchTable) {
      return Object.create(this)._init(matchTable);
    },

    // Reuse the query fragment and search-bar action for other match views.
    createFragment : function (anchor, query) {
      const fragment = Object.create(this);
      fragment.toString = query;
      return fragment._initFragment(anchor);
    },

    // Initialize query creator
    _init : function (matchTable) {

      // Parameter checks
      if (matchTable === undefined)
        throw new Error('Missing parameters');
      else if (!(matchTable instanceof Node))
        throw new Error('Requires element');

      const t = this;

      // Collect the token sequence in an array
      t._query = []
      t._spans = new Map();

      // Listen on the match table
      matchTable.addEventListener(
        "click", t.clickOnAnno.bind(t), false
      );

      return t._initFragment(matchTable);
    },

    _initFragment : function (anchor) {
      const t = this;
      t._anchor = anchor;

      // Initialize element
      const e = t._el = document.createElement('p');
      e.classList.add('query','fragment');

      // Prepend info text
      e.addE('span').addT(loc.NEW_QUERY + ':');

      // Append query fragment part
      t._queryFragment = e.addE('span');

      // Event when the query fragment is clicked
      e.tabIndex = 0;
      e.setAttribute('role', 'button');
      queryUtil.activate(e, t.toQueryBar.bind(t));

      // Get some basic information - see tutorial.js
      // TODO:
      //   It may be better to consultate a global object
      //   like KorAP.Hint, however ...
      t._ql = document.getElementById("ql-field");
	    t._q = document.getElementById("q-field")

      t._shown = false;
      return t;
    },


    // Realease a click event on the annotation table
    clickOnAnno : function (event) {
      
      // Listen for clicks on table cells
      if (event.target !== event.currentTarget) {

        // Get target event
        let target = event.target;

        // Span cells occupy a range of columns, not a single token.
        const spanCell = target.closest('td.span-annotation');
        if (spanCell) {
          this.toggleSpan(spanCell);
          event.stopPropagation();
          return;
        }
        if (target.closest('tr.span-row'))
          return;

        let head, foundry, layer, i, sib, annotation;

        if (target.tagName == 'TD') {

          if (target.textContent === '' || target.classList.contains("notinindex"))
            return;

          if (target.classList.contains('matchkeyvalues'))
            return;


          // Check foundry and layer
          head    = target.parentNode.getElementsByTagName('th');
          foundry = head[0].innerText;
          layer   = head[1].innerText;

          // Check index position:
          i = -2;
          sib = target;
          while ((sib = sib.previousSibling) != null) {
            if (sib.nodeType === 1)
              i++;
          };

          // Get annotation value from cell
          annotation = _getAnnotation(foundry + '/' + layer + '=', target);

          if (annotation !== '') {

            // Add term
            this.toggleInToken(target, i, annotation);
          };
        }

        // The annotation is part of a key-value-pair
        else if (target.tagName == 'SPAN' || target.tagName == 'DIV') {

          if (target.textContent === '' || target.classList.contains("notinindex"))
            return;

          if (target.tagName == 'SPAN') {
            target = target.parentNode;
          };

          // Check foundry and layer
          const parentCell = target.parentNode;
          head    = parentCell.parentNode.getElementsByTagName('th');
          foundry = head[0].innerText;
          layer   = head[1].innerText;

          // Check index position of parent cell
          i = -2;
          sib = parentCell;
          while((sib = sib.previousSibling) != null) {
            if (sib.nodeType === 1)
              i++;
          };

          // Get annotation value from cell
          annotation = _getAnnotation(foundry + '/' + layer + '=', target);

          if (annotation !== '') {

            // Add term
            this.toggleInToken(target, i, annotation);
          }
        }

        // Get orth values
        else if (target.tagName == 'TH') {

          // The head is in the top row
          if (target.parentNode.parentNode.tagName == 'THEAD') {

            // Ignore cutted field
            if (target.classList.contains("cutted")) {
              return;
            }

            i = -2;
            sib = target;
            while ((sib = sib.previousSibling) != null) {
              if (sib.nodeType === 1)
                i++;
            };

            // Target is an orth
            if (i >= 0) {
              this.toggleInToken(target, i, _getAnnotation("orth=",target));
            }            
          }

          // The head refers to the complete row
          // Mark the complete row!
          else {

            // Check foundry and layer
            head    = target.parentNode.getElementsByTagName('th');
            foundry = head[0].innerText;
            layer   = head[1].innerText;
            const prefix = foundry + '/' + layer + '=';

            // Iterate over all siblings
            i = 0;
            sib = target;
            while ((sib = sib.nextSibling) != null) {
              if (sib.nodeType !== 1 || sib.tagName === 'TH')
                continue;

              // Is a key-value-cell
              if (sib.classList.contains('matchkeyvalues')) {

                Array.from(
                  sib.getElementsByTagName('div')
                ).forEach(function(keyvaluepair){

                  // Get annotation value from cell
                  annotation = _getAnnotation(prefix, keyvaluepair);

                  if (annotation !== '') {

                    // Add annotation to string
                    this._addToToken(i, annotation);
                    keyvaluepair.classList.add('chosen');
                  };
                }, this);
              }

              // Normal cell
              else {

                // Get annotation value from cell
                annotation = _getAnnotation(prefix, sib);

                if (annotation !== '') {

                  // Add annotation to string
                  this._addToToken(i, annotation);
                  sib.classList.add('chosen');
                };
              }

              i++;
            };
          };
        };
      };

      event.stopPropagation();
    },


    // Add term to token
    _addToToken : function (index, term) {

      let token = this._query[index];

      // Initialize token
      if (token === undefined) {
        token = this._query[index] = [];
      };

      // Push to token array
      token.push(term);

      // Make terms unique
      this._query[index] = token.filter(
        function (e, i, arr) {
          return arr.lastIndexOf(e) === i;
        }
      );

      this.show();
    },


    // Remove term from token
    _removeFromToken : function (index, term) {
      let token = this._query[index];

      if (token === undefined)
        return;

      token.splice(token.indexOf(term), 1);

      this._query[index] = token.length > 0 ? token : undefined;
      
      this.show();
    },

    
    // Get element representing annotation line
    element : function () {
      return this._el;
    },


    // Check if the query fragment is shown
    shown : function () {
      return this._shown;
    },

    
    // Show annotation fragment
    show : function () {

      const t = this;
      const str = t.toString();
      const m = t._anchor;

      // Fragment is empty
      if (str === '') {

        // Hide element
        if (t._shown === true) {
          m.parentNode.removeChild(t._el);
          t._shown = false;
        }
      }

      // Fragment is defined
      else {

        if (t._shown === false) {

          // Insert after
          m.parentNode.insertBefore(
            t._el, m.nextSibling
          );
          t._shown = true;
        };

        // set value
        t._queryFragment.innerText = str;
      };
    },


    // Add term to token if not yet chosen, otherwise remove
    toggleInToken : function (node, index, term) {
      const cl = node.classList;
      if (cl.contains('chosen')) {
        this._removeFromToken(index, term);
        cl.remove('chosen');
      }
      else {
        this._addToToken(index, term);
        cl.add('chosen');
      };
    },

    toggleSpan : function (cell) {
      if (this._spans.has(cell)) {
        this._spans.delete(cell);
      }
      else {
        const label = queryUtil.literal(cell.dataset.spanValue);
        this._spans.set(cell, {
          start: Number(cell.dataset.spanStart),
          end: Number(cell.dataset.spanEnd),
          query: '<' + cell.dataset.spanLayer + '=' + label + '>'
        });
      }
      const chosen = this._spans.has(cell);
      cell.classList.toggle('chosen', chosen);
      cell.querySelector('button').setAttribute('aria-pressed', String(chosen));
      this.show();
    },


    // Stringify annotation
    toString : function () {
      const tokens = [];
      this._query.forEach((token, index) => {
        if (token)
          tokens.push({start: index, end: index + 1, query: '[' + token.sort().join(' & ') + ']'});
      });
      const spans = [...this._spans.values()];
      if (spans.length === 1 && tokens.length &&
          tokens.every(token => spans[0].start <= token.start && token.end <= spans[0].end)) {
        // Keep a token hit selectable within the chosen span.
        return 'focus(contains(' + spans[0].query + ', {' + _sequence(tokens) + '}))';
      }
      return _sequence(spans.concat(tokens));
    },


    // Add query fragment to query bar
    toQueryBar : function (e) {
      const t = this;

      if (!t._ql || !t._q) {
        console.log('No query language object defined');
        return;
      };

      // Find query language field for Poliqarp
      const ql = Array.from(
        t._ql.options
      ).find(e => e.value == 'poliqarp');

      if (ql)
        ql.selected = true;

      // Insert to query bar
      t._q.value = t.toString();

      // Scroll to top
      window.scrollTo(0, 0);
    }
  };  
});
