/**
 * Open and close a tutorial page.
 * The current page is stored and retrieved in a session cookie.
 */
// TODO: Make this a panel
// TODO: Add query mechanism!
// TODO: Highlight current section:
//       http://stackoverflow.com/questions/24887258/highlight-navigation-link-as-i-scroll-down-the-page
import sessionClass from '../session/session.js';
import buttonGroupClass from '../buttongroup/buttongroup.js';
import KorAP from '../util/util.js';

  // Localization values
  const loc   = KorAP.Locale;
  loc.CLOSE = loc.CLOSE || 'Close';

  const d = document;

  // Keep fragments after the query string and avoid duplicate embedded
  // parameters when following links inside the tutorial frame.
  function embeddedURL (url) {
    const hash = url.indexOf('#');
    const fragment = hash < 0 ? '' : url.substring(hash);
    const base = hash < 0 ? url : url.substring(0, hash);
    const query = base.indexOf('?');
    const params = new URLSearchParams(query < 0 ? '' : base.substring(query + 1));
    params.set('embedded', 'true');
    return (query < 0 ? base : base.substring(0, query)) + '?' + params + fragment;
  }
  
export default class Tutorial {

    /**
     * Create new tutorial object.
     * Accepts an element to bind the tutorial window to.
     * Throws an error if no element or no tutorial URL is given.
     */
    constructor (obj,session) {
      if (!obj)
	      throw new Error("Missing parameters");
      this._init(obj,session);
    }


    // Initialize Tutorial object
    _init (obj, session) {
      const t = this;

      if (session === undefined) {
	      t._session = new sessionClass();
      }
      else {
	      t._session = session;
      };
    
      if (obj) {
	      t._show = obj;
	      t.start = obj.getAttribute('href');

        // Unknown which tutorial to show
        if (!t.start)
          throw new Error("Missing parameters");
        
	      obj.removeAttribute('href');

	      obj.onclick = function () {
	        this.show();
	      }.bind(t);

	      // Injects a tutorial div to the body
	      const div = d.createElement('div');
	      div.setAttribute('id', 'tutorial');
	      div.style.display = 'none';
	      d.getElementsByTagName('body')[0].appendChild(div);

	      t._iframe = null;
	      t._el = div;

	      // Some fields
	      t._ql     = d.getElementById("ql-field");
	      t._q      = d.getElementById("q-field")
	      t._cutoff = d.getElementById("q-cutoff-field");
      };

      return t;
    }


    /**
     * Initialize a search with a defined query.
     */
    useQuery (e) {
      const t = this;
      const q  = e.getAttribute("data-query"),
            ql = e.getAttribute("data-query-language"),
            qc = e.getAttribute("data-query-cutoff");

      if (qc !== 0 && qc !== "0" && qc !== "off" && qc !== null) {
        if (t._cutoff)
	        t._cutoff.checked = true;
      };

      if (KorAP.QLmenu) {
        KorAP.QLmenu.selectValue(ql);
      }

      else if (t._ql) {
        let found = Array.from(t._ql.options).find(o => o.value === ql);
        if (found)
          found.selected = true;
      };

      if (t._q)
        t._q.value = q;

      t.setPage(e);
      t.hide();

      d.body.scrollTop = 0;
      d.documentElement.scrollTop = 0; 
    }


    /**
     * Decorate a page with query event handler.
     */
    initQueries (d) {
      let qs = d.querySelectorAll('pre.query.tutorial:not(.unsupported)');
      const that = this;
      for (var i = 0; i < qs.length; i++) {
	      qs[i].onclick = function (e) {
	        that.useQuery(this,e);
	      };
      };
    }

    /**
     * Decorate embedded-link elements based on page context.
     * - Non-doc page: open in tutorial frame
     * - Doc page (embedded or standalone): store page and navigate
     */
    initDocLinks (container) {
      const that = this;
      // This may be a document inside the iframe, while the Tutorial
      // instance itself lives in the parent window.
      const doc = container.ownerDocument || container;
      const path = doc.location ? doc.location.pathname : '';
      const prefix = doc.body.getAttribute('data-korap-url') || '';
      const localPath = path.substring(prefix.length);
      const isDocPage = /^\/doc(?:\/|$)/.test(localPath);
      const isEmbedded = doc.body.classList.contains('embedded');

      Array.from(container.getElementsByClassName('embedded-link')).forEach(
        link => {
          const url = link.getAttribute('href');
          if (!url)
            return;
          if (!isDocPage && !isEmbedded) {
            link.onclick = function (e) {
              // Preserve modified clicks and links explicitly targeting a
              // different browsing context.
              if (e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
                  (this.target && this.target !== '_self'))
                return true;
              e.preventDefault();
              that.openPage(this.getAttribute('href'));
            };
          } else {
            if (isEmbedded)
              link.setAttribute('href', embeddedURL(url));
            link.onclick = function () {
              that.setPage(this.getAttribute('href'));
              return true;
            };
          }
        }
      );
    }


    /**
     * Open a specific page in the tutorial frame.
     */
    openPage (url) {
      const t = this;
      const embedUrl = embeddedURL(url);
      t._session.set('tutpage', embedUrl);
      if (t._iframe !== null) {
        t._iframe.setAttribute('src', embedUrl);
      };
      t.show();
    }


    /**
     * Show the tutorial page embedded.
     */
    show () {
      const t = this;
      const element = t._el;
      if (element.style.display === 'block')
	      return;

      if (t._iframe === null) {
	      t._iframe = d.createElement('iframe');
	      t._iframe.setAttribute(
	        'src',
          embeddedURL(t.getPage() || t.start)
	      );

        const btn = new buttonGroupClass(
          ['action','button-view']
        );

        btn.add(loc.CLOSE, {'cls':['button-icon','close']}, function () {
          element.style.display = 'none';
        });

        element.appendChild(btn.element());

	      // Add open in new window button
	      // Add scroll to top button
	      /*
	        var info = document.createElement('li');
	        info.appendChild(document.createElement('span'))
	        .appendChild(document.createTextNode(loc.SHOWINFO));
	        info.classList.add('info');
	        info.setAttribute('title', loc.SHOWINFO);

	        ul.appendChild(close);
	        element.appendChild(ul);
        */
	      element.appendChild(t._iframe);
      };

      element.style.display = 'block';
    }


    /**
     * Close tutorial window.
     */
    hide () {
      this._el.style.display = 'none';
    }


    /**
     * Set a page to be the current tutorial page.
     * Expects either a string or an element.
     */
    setPage (obj) {
      let page = obj;

      if (typeof page != 'string') {
	const l = this._iframe !== null ? this._iframe.contentWindow.location : window.location;

        page = l.pathname + l.search;

	for (let i = 1; i < 5; i++) {
	  if ((obj.nodeName === 'SECTION' || obj.nodeName === 'PRE') && obj.hasAttribute('id')) {
	    page += '#' + obj.getAttribute('id');
	    break;
	  }
	  else {
	    obj = obj.parentNode;
            if (obj === null)
              break;
	  };
	};
      };
      this._session.set('tutpage', page);
    }


    /**
     * Get the current tutorial URL
     */
    getPage () {
      return this._session.get('tutpage');
    }
}

