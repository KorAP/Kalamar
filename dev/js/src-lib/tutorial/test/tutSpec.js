import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import tutClass from '../tutorial.js';
import '../../util/util.js';

  describe('KorAP.Tutorial', function () {

    let tutObj;

    const clean = function () {
      ['tutorial','q-field','ql-field'].forEach(
        function (id) {
          const el = document.getElementById(id);
          if (el != null) {
            el.parentNode.removeChild(el);
          };
        }
      );
    };
    
    beforeEach(clean);
    afterEach(clean);

    function queryFactory (query, ql = 'poliqarp', cutoff = true) {
      const q = document.createElement('div');
      q.setAttribute('data-query', query);
      q.setAttribute('data-query-language', ql);
      q.setAttribute('data-query-cutoff', cutoff);
      return q;
    };
    
    it('should be initializable', function () {
      tutObj = document.createElement('div');
      let tut;
      expect(() => new tutClass(tutObj)).toThrow();

      tutObj = document.createElement('div');
      tutObj.setAttribute('href', '/doc/ql');
      tut = new tutClass(tutObj);
      expect(tut).toBeTruthy();
      tut._session.clear();
    });

    it('should rewrite to JS open', function () {
      tutObj = document.createElement('div');
      tutObj.setAttribute('href', 'http://example.com');
      expect(tutObj.getAttribute('href')).toBeTruthy();
      expect(tutObj.onclick).toBeNull();
      var tut = new tutClass(tutObj);
      expect(tutObj.getAttribute('href')).toBeFalsy();
      expect(tutObj.onclick).not.toBeNull();
      tut._session.clear();
    });

    it('should create an embedded tutorial', function () {      
      expect(document.getElementById('tutorial')).toBeFalsy();
      
      tutObj = document.createElement('div');
      tutObj.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutObj);

      let tutEmb = document.getElementById('tutorial');
      expect(tutEmb).toBeTruthy();

      expect(tutEmb.style.display).toEqual('none');
      tut._session.clear();
    });

    it('should be visible', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();
      let tutEmb = document.getElementById('tutorial');

      expect(tutEmb.style.display).toEqual('none');
      expect(tutEmb.getElementsByTagName('IFRAME')[0]).toBeUndefined();

      tut.show();

      expect(tutEmb.style.display).toEqual('block');

      let iframe = tutEmb.getElementsByTagName('IFRAME')[0];
      expect(iframe).not.toBeUndefined();
      expect(iframe.getAttribute('src')).toEqual('/doc/ql?embedded=true');
      tut._session.clear();
    });

    it('should be visible by click', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();
      let tutEmb = document.getElementById('tutorial');

      expect(tutEmb.style.display).toEqual('none');
      expect(tutEmb.getElementsByTagName('IFRAME')[0]).toBeUndefined();

      tutE.click();

      expect(tutEmb.style.display).toEqual('block');

      let iframe = tutEmb.getElementsByTagName('IFRAME')[0];
      expect(iframe).not.toBeUndefined();
      expect(iframe.getAttribute('src')).toEqual('/doc/ql?embedded=true');
      tut._session.clear();
    });
    
    it('should be hidable', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();
      let tutEmb = document.getElementById('tutorial');

      tut.show();
      expect(tutEmb.style.display).toEqual('block');

      let iframe = tutEmb.getElementsByTagName('IFRAME')[0];
      expect(iframe).not.toBeUndefined();

      tut.hide();
      expect(tutEmb.style.display).toEqual('none');

      iframe = tutEmb.getElementsByTagName('IFRAME')[0];
      expect(iframe).not.toBeUndefined();
      tut._session.clear();
    });

    it('should remember page', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();

      expect(tut.getPage()).toBeUndefined();

      tut.setPage('poliqarp');
      expect(tut.getPage()).toEqual('poliqarp');

      // Remember section
      let sec = document.createElement('SECTION');
      sec.setAttribute('id', 'cosmas-ii');    

      tut.setPage(sec);
      expect(tut.getPage().endsWith('#cosmas-ii')).toBeTruthy();

      // Check an inner obj
      let doc = document.createElement('div');

      // Create wrappers
      let docP = document.createElement('div');
      docP.appendChild(sec);
      let pre = sec = sec.addE('pre');
      sec = sec.addE('section');
      sec.appendChild(doc);

      expect(docP.outerHTML).toEqual(
        '<div><section id="cosmas-ii"><pre><section><div>' +
          '</div></section></pre></section></div>'
      );

      tut.setPage(doc);
      expect(tut.getPage().endsWith('#cosmas-ii')).toBeTruthy();

      pre.setAttribute('id', 'middle');

      tut.setPage(doc);
      expect(tut.getPage().endsWith('#middle')).toBeTruthy();
      tut._session.clear();
    });

    it('should enable embedded queries', function () {

      // qField
      const qField = document.createElement('input');
      qField.setAttribute('id','q-field');
      qField.value = 'xxx';
      document.body.appendChild(qField);

      // qlSelect
      const qlField = document.createElement('select');
      qlField.setAttribute('id','ql-field');
      let opt = qlField.addE('option');
      opt.setAttribute('value', 'poliqarp');
      opt = qlField.addE('option');
      opt.setAttribute('value', 'cosmas-ii');
      opt.selected = true;
      document.body.appendChild(qlField);

      expect(qlField.options[qlField.selectedIndex].value).toEqual('cosmas-ii');

      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');

      let tut = new tutClass(tutE);
      tut._session.clear();

      let tutEmb = document.getElementById('tutorial');
      expect(tutEmb).toBeTruthy();

      expect(tutEmb.style.display).toEqual('none');

      tut.show();

      expect(tutEmb.style.display).toEqual('block');
      expect(qField.value).toEqual("xxx");
      
      let q = queryFactory("[orth=works]");
      tut.useQuery(q);
      expect(qField.value).toEqual("[orth=works]");
      expect(qlField.options[qlField.selectedIndex].value).toEqual('poliqarp');
      expect(tutEmb.style.display).toEqual('none');
      tut._session.clear();
    });

    it('should initialize queries', function () {

      // qField
      const qField = document.createElement('input');
      qField.setAttribute('id','q-field');
      qField.value = 'xxx';
      document.body.appendChild(qField);
      
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();
      let tutEmb = document.getElementById('tutorial');

      let queries = document.createElement('div');

      let pre0 = document.createElement('div');
      queries.appendChild(pre0);
      
      let pre1 = document.createElement('pre');
      pre1.classList.add('query','tutorial');
      pre1.setAttribute('data-query', 'yyy');
      queries.appendChild(pre1);
      
      let pre2 = document.createElement('pre');
      pre2.classList.add('query','tutorial','unsupported');
      queries.appendChild(pre2);

      let pre3 = document.createElement('div');
      queries.appendChild(pre3);

      let pre4 = document.createElement('pre');
      pre4.classList.add('query','tutorial');
      queries.appendChild(pre4);

      expect(pre0.onclick).toBeNull();
      expect(pre1.onclick).toBeNull();
      expect(pre2.onclick).toBeNull();
      expect(pre3.onclick).toBeNull();
      expect(pre4.onclick).toBeNull();
      
      tut.initQueries(queries);

      expect(pre0.onclick).toBeNull();
      expect(pre1.onclick).not.toBeNull();
      expect(pre2.onclick).toBeNull();
      expect(pre3.onclick).toBeNull();
      expect(pre4.onclick).not.toBeNull();      

      expect(document.getElementById('q-field').value).toBe("xxx")
      pre1.click();
      expect(document.getElementById('q-field').value).toBe("yyy")

      tut._session.clear();
    });

    it('should initialize embedded-links on non-doc page', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();

      // Test runner URL is not /doc/... so this is a non-doc page context
      KorAP.URL = '';

      let container = document.createElement('div');

      let a;
      let l1 = a = container.addE('a');
      a.setAttribute('href','/other');
      let l2 = a = container.addE('a');
      a.setAttribute('href','/doc/ql');
      a.classList.add('embedded-link');
      let l3 = a = container.addE('a');
      a.setAttribute('href','/doc/data/annotation');
      a.classList.add('embedded-link');

      expect(l1.onclick).toBeNull();
      expect(l2.onclick).toBeNull();
      expect(l3.onclick).toBeNull();

      tut.initDocLinks(container);

      // Only embedded-link elements get handlers
      expect(l1.onclick).toBeNull();
      expect(l2.onclick).not.toBeNull();
      expect(l3.onclick).not.toBeNull();

      // Modified clicks retain the normal link behaviour.
      let modified = { ctrlKey: true, preventDefault: vi.fn() };
      expect(l3.onclick.call(l3, modified)).toBe(true);
      expect(modified.preventDefault).not.toHaveBeenCalled();
      expect(tut.getPage()).toBeUndefined();

      // On non-doc page, clicking opens in tutorial frame
      let event = { preventDefault: vi.fn() };
      l3.onclick.call(l3, event);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(tut.getPage()).toEqual('/doc/data/annotation?embedded=true');

      let tutEmb = document.getElementById('tutorial');
      expect(tutEmb.style.display).toEqual('block');

      let iframe = tutEmb.getElementsByTagName('IFRAME')[0];
      expect(iframe).not.toBeUndefined();
      expect(iframe.getAttribute('src')).toEqual('/doc/data/annotation?embedded=true');
      tut._session.clear();
    });

    it('should open page in tutorial frame', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();

      expect(tut.getPage()).toBeUndefined();

      tut.openPage('/doc/data/annotation');

      expect(tut.getPage()).toEqual('/doc/data/annotation?embedded=true');

      let tutEmb = document.getElementById('tutorial');
      expect(tutEmb.style.display).toEqual('block');

      let iframe = tutEmb.getElementsByTagName('IFRAME')[0];
      expect(iframe).not.toBeUndefined();
      expect(iframe.getAttribute('src')).toEqual('/doc/data/annotation?embedded=true');
      tut._session.clear();
    });

    it('should update iframe src on subsequent openPage calls', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();

      tut.openPage('/doc/ql/poliqarp-plus');

      let tutEmb = document.getElementById('tutorial');
      let iframe = tutEmb.getElementsByTagName('IFRAME')[0];
      expect(iframe.getAttribute('src')).toEqual('/doc/ql/poliqarp-plus?embedded=true');

      tutEmb.style.display = 'none';
      tut.openPage('/doc/data/annotation');
      expect(iframe.getAttribute('src')).toEqual('/doc/data/annotation?embedded=true');
      expect(tutEmb.style.display).toEqual('block');
      tut._session.clear();
    });

    it('should handle URLs with existing query params in openPage', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      let tut = new tutClass(tutE);
      tut._session.clear();

      tut.openPage('/doc/ql?foo=bar');

      expect(tut.getPage()).toEqual('/doc/ql?foo=bar&embedded=true');

      tut.openPage('/instance/test/doc/ql?foo=bar&embedded=true#examples');
      expect(tut.getPage()).toEqual('/instance/test/doc/ql?foo=bar&embedded=true#examples');
      expect(tut._iframe.getAttribute('src')).toEqual(tut.getPage());

      tut.openPage('/instance/test/doc/ql/poliqarp-plus#complex');
      expect(tut.getPage()).toEqual('/instance/test/doc/ql/poliqarp-plus?embedded=true#complex');
      tut._session.clear();
    });

    it('keeps links within embedded documentation and remembers their destination', function () {
      const tutE = document.createElement('div');
      tutE.setAttribute('href', '/doc/ql');
      const tut = new tutClass(tutE);
      tut._session.clear();

      // The parent Tutorial instance decorates links in a different document.
      const embedded = document.implementation.createHTMLDocument('');
      embedded.body.classList.add('embedded');
      embedded.body.innerHTML = '<a class="embedded-link" href="/doc/ql/regexp#classes">Regex</a>';
      tut.initDocLinks(embedded);

      const link = embedded.querySelector('a');
      expect(link.getAttribute('href')).toEqual('/doc/ql/regexp?embedded=true#classes');
      expect(link.onclick()).toBe(true);
      expect(tut.getPage()).toEqual('/doc/ql/regexp?embedded=true#classes');
      expect(tut._iframe).toBeNull();
      tut._session.clear();
    });
  });
