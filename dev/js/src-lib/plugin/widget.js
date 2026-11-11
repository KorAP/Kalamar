/**
 * The plugin system is based
 * on registered widgets (iframes) from
 * foreign services.
 * The widget component represents a single iframe and is
 * implemented as a view object.
 *
 * @author Nils Diewald
 */
import viewClass from '../view/view.js';
import serviceClass from './service.js';
import '../util/util.js';

  class Widget extends viewClass {

    /**
     * Create new widget
     */
    constructor (data) {
      super(['widget']);
      serviceClass.prototype._init.call(this, data);
      this.isWidget = true;
    }

    /**
     * The element of the widget as embedded in the view
     */
    show () {

      if (this._load) {
        if (this._el)
          this._el.classList.add('show');
        return this._load;
      }

      let obj = this.load();
      this._load.classList.add("widget", "show");
      obj.setAttribute('loading', 'lazy');

      // Per default there should at least be a button
      // for settings, if the plugin requires settings.
      // Otherwise a button indicating this is a plugin
      // is a nice idea as well.
      
      this.actions().add(
        this.name, {'cls':['button-icon', 'plugin']}, function (e) {

          // Temporary
          let str = this.name;
          if (this.desc !== undefined) {
            str += "\n\n" + this.desc;
          };
          window.alert(str);
      }.bind(this));
      
      return obj;
    }

    // Resize iframe
    resize (data) {
      this.show().style.height = data.height + 'px';
    }


    // On closing the widget view
    onClose () {
      if (this._mgr) {
        this._mgr._closeService(this.id);
        this._mgr = undefined;
      };
    }
  }

  // Migration note: Replaces upgradeTo of the RequireJS 
  // ES6 classes can inherit from only one class:
  //  Object.create(viewClass)._init(['widget'])
  // .upgradeTo(serviceClass)._init(data)
  // .upgradeTo(this)._init();
  
  // The widget is a view and a service:
  // Add the service methods (but not the initializer) to the widget
  Object.getOwnPropertyNames(serviceClass.prototype)
    .filter(m => m !== 'constructor' && m !== '_init')
    .forEach(m => Widget.prototype[m] = serviceClass.prototype[m]);

export default Widget;
