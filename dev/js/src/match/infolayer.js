/**
 * Object representing information
 * about a match's layer annotation.
 */
"use strict";

define(function () {

  const _AvailableRE =
    new RegExp("^([^\/]+?)\/([^=]+?)(?:=(spans|rels|tokens))?$");

  // Flat span layers in their display order in the token table.
  const _tableSpanLayers = ['speech', 'ne', 's', 'e'];

  return {
    /**
     * Create new match information
     * object for one layer.
     *
     * Alternatively pass a string as
     * <tt>base/s=span</tt>
     *
     * @param foundry
     */
    create : function (foundry, layer, type) {
      return Object.create(this)._init(foundry, layer, type);
    },


    // Initialize Layer 
    _init : function (foundry, layer, type) {
      if (foundry === undefined)
	      throw new Error("Missing parameters");

      const t = this;
      
      if (layer === undefined) {
	      if (_AvailableRE.exec(foundry)) {
	        t.foundry = RegExp.$1;
	        t.layer = RegExp.$2;
	        t.type = RegExp.$3;
	      }
	      else {
	        throw new Error("Missing parameters");
	      };
      }
      else {
	      t.foundry = foundry;
	      t.layer = layer;
	      t.type = type;
      };
      
      if (t.type === undefined)
	      t.type = 'tokens';

      return t;
    },

    /**
     * Flat span layers shown in the token table. Older indexes may advertise
     * named entities as tokens even when they also contain indexed spans.
     */
    isTableSpan : function () {
      return (this.type === 'spans' && this.tableSpanOrder(this.layer) !== -1) ||
        (this.type === 'tokens' && this.layer === 'ne');
    },

    tableSpanOrder : function (layer) {
      return _tableSpanLayers.indexOf(layer);
    }
  };
});

