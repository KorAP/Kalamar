"use strict";

define(function () {
  // Be conservative about bare Poliqarp+ keys, including the reserved
  // lexer words (POSITION_OP, RELATION_OP, MATCH_OP, etc.).
  const unquoted = /^[\p{L}\p{N}_-]+$/u;
  const reserved = new Set([
    'contains', 'startswith', 'startsWith', 'endswith', 'endsWith',
    'matches', 'overlaps', 'dominates', 'dependency', 'relatesTo',
    'focus', 'split', 'submatch', 'within', 'meta'
  ]);
  const isBare = value => unquoted.test(value) && !reserved.has(value);

  return {
    literal : function (value, type = 'literal') {
      if (isBare(value))
        return value;

      // Morphology values may be key:value pairs. Preserve them only when
      // both parts are valid bare keys; Poliqarp+ cannot quote the value
      // part separately. A verbatim key preserves the entire indexed term.
      if (type === 'term') {
        const parts = value.split(':');
        if (parts.length === 2 && parts.every(isBare))
          return value;
      }

      return "'" + value.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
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
