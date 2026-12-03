"use strict";

define(function () {
  // Token annotation terms may contain a key:value pair; span and relation
  // labels and surface words are literal keys, including any colons.
  const unquoted = {
    term: /^(?:[^ :.'\\|&,*]+:)?[^ :.'\\|&,*]+$/,
    literal: /^[\p{L}\p{N}_-]+$/u
  };

  return {
    literal : function (value, type = 'literal') {
      return unquoted[type].test(value) ? value :
        "'" + value.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
    },

    activate : function (element, callback) {
      const activate = event => {
        event.preventDefault();
        event.stopPropagation();
        callback(event);
      };
      element.addEventListener('click', activate);
      element.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ')
          activate(event);
      });
    },

    // Join already ordered, disjoint selections with token gaps. Callers
    // without exact token offsets can supply a more general gap expression.
    join : function (items, gapQuery = gap => gap === 1 ? '[]' : '[]{' + gap + '}') {
      return items.map((item, i) => {
        const gap = i ? item.start - items[i - 1].end : 0;
        return (gap > 0 ? gapQuery(gap) : '') + item.query;
      }).join('');
    }
  };
});
