/**
 * Test suite for guided tour
 * 
 * @author Helge Stallkamp
 */

import { describe, it, expect, afterAll } from 'vitest';
import KorAP from '../../util/util.js';
import '../../loc/dereko.js';
import tourClass from '../tours.js';
import vcClass from '../../vc/vc.js';
import docClassUnspec from '../../vc/vc/unspecified.js';
import sessionClass from '../../session/session.js';
import matchClass from '../../match/match.js';
import hintClass from '../../hint/hint.js';
import '../../hint/hint/foundries/cnx.js';

// jsdom has no layout engine, so the relation view has no bounding boxes
const emptyRect = { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
if (!Range.prototype.getBoundingClientRect)
  Range.prototype.getBoundingClientRect = () => emptyRect;
if (!SVGElement.prototype.getBBox)
  SVGElement.prototype.getBBox = () => emptyRect;

  const loc   = KorAP.Locale;
  loc.TOUR_Relations = "malt/d";

  var introKorAP =
  "<nav class='navbar'>" +
    "<a class='logo' href='/'>" +
      "<h1>" +
        "<span>KorAP-HeDeV - Korpusanalyseplattform der nächsten Generation</span>" +
        "<div class='logoaddon' style='right: 0.1rem;'>HeDeV</div>" +
      "</h1>" +
    "</a>" +

    "<div class='navbar-group'>" +
      "<h3 class='nav-link'><a class='link-guided-tour' href='#'>Tour</a></h3>" +
      "<h3 class='nav-link'><a class='tutorial' id='view-tutorial'>Hilfe</a></h3>" +
    "</div>" +

    "<div class='burger-icon show'></div>" +
  "</nav>" +

  "<header>" +
    "<form autocomplete='off' action='/' id='searchform'>" +

      "<div id='searchbar'>" +
        "<input autocapitalize='none' autocomplete='off' autocorrect='off' " +
               "autofocus='autofocus' id='q-field' name='q' " +
               "placeholder='Finde ...' spellcheck='false' type='search'>" +
        "<button type='submit' id='qsubmit' title='Los!'><span>Los!</span></button>" +
      "</div>" +

      "<div id='vc-view'>" +
        "<div class='vc'>" +
          "<div class='builder'>" +
            "<div class='doc unspecified'><span>⋯</span></div>" +
          "</div>" +

          "<div class='action button-view button-group'>" +
            "<span title='Zuklappen' class='button-icon minimize'>" +
              "<span>Zuklappen</span>" +
            "</span>" +
          "</div>" +

          "<div>" +
            "<div class='panel vcinfo'>" +
              "<div></div>" +
              "<div class='action button-panel vcinfo button-group'>" +
                "<span title='Korpusstatistik' class='statistic'>" +
                  "<span>Korpusstatistik</span>" +
                "</span>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +

        "in" +
        "<span id='vc-choose' class='select'><span>allen Korpora</span></span>" +
        "<input id='cq' name='cq' type='text' style='display: none;'>" +

        "mit" +
        "<span class='select'>" +
          "<select id='ql-field' name='ql' style='display: none;'>" +
            "<option value='poliqarp'>Poliqarp</option>" +
            "<option value='cosmas2'>Cosmas II</option>" +
            "<option value='annis'>Annis QL</option>" +
            "<option value='cql'>CQL v1.2</option>" +
            "<option value='fcsql'>FCSQL</option>" +
          "</select>" +

          "<span style='display: inline;'>Poliqarp</span>" +
          "<ul style='outline: none;' tabindex='0' class='menu roll'>" +
            "<span class='pref'></span>" +
            "<div class='lengthField'>" +
              "<span>Poliqarp--</span>" +
              "<span>Cosmas II--</span>" +
              "<span>Annis QL--</span>" +
              "<span>CQL v1.2--</span>" +
              "<span>FCSQL--</span>" +
            "</div>" +
            "<div class='ruler' style='display: none;'>" +
              "<span></span><div></div>" +
            "</div>" +
          "</ul>" +
        "</span>" +

        "<div class='button right'>" +
          "<input checked='checked' class='checkbox' id='q-cutoff-field' " +
                 "name='cutoff' type='checkbox' value='1'>" +
          "<label for='q-cutoff-field' " +
                 "title='Zeige nur die ersten Treffer in beliebiger Reihenfolge'>" +
            "<span id='glimpse'></span>Glimpse" +
          "</label>" +
        "</div>" +

        "<div class='clear'></div>" +
      "</div>" +
    "</form>" +
  "</header>" +

  "<div class='hint mirror' " +
       "style='height: 0px; left: 238px; top: 36px; width: 1272px; padding-left: 2px; " +
              "margin-left: 0px; border-left-width: 2px; border-left-style: solid; " +
              "font-size: 14.6667px; font-family: Noto Sans;'>" +
    "<span></span>" +
    "<div id='hint' class=''>" +
      "<div style='display: none;' class='alert hint'></div>" +
      "<ul style='outline: none;' tabindex='0' class='menu roll hint'>" +
        "<span class='pref'></span>" +
        "<div class='lengthField'>" +
          "<span>Base Annotation--</span>" +
          "<span class='desc'>Structure--</span>" +
          "<span>DeReKo--</span>" +
          "<span class='desc'>Structure--</span>" +
        "</div>" +
        "<div class='ruler' style='display: none;'>" +
          "<span></span><div></div>" +
        "</div>" +
      "</ul>" +
    "</div>" +
  "</div>";

  var preDefinedStat={
      "documents":12,
      "tokens":2323,
      "sentences":343434,
      "paragraphs":45454545
      };

  
  KorAP.API.getCorpStat = function(collQu, cb){
    return cb(preDefinedStat);
  }; 
  

   var noresultkorap =  
  "<div id='search' class=''>" + 
    "<div class='panel result'><div></div></div></div>" +
    "<p class='no-results'>Unable to perform the action.</p>" +
  "</div>";
  
  var resultkorap =  
    "<div id='search'>" +
      "<ol class='align-left' tabindex='-8'>" +
        "<li data-corpus-id='WPD' " +
          "data-doc-id='WWW'" +
          "data-text-id='03313'" +
          "data-match-id='p102-103'" +
          "data-available-info='base/s=spans corenlp/c=spans corenlp/ne=tokens corenlp/p=tokens corenlp/s=spans glemm/l=tokens mate/l=tokens mate/m=tokens mate/p=tokens opennlp/p=tokens opennlp/s=spans tt/l=tokens tt/p=tokens tt/s=spans xip/c=spans malt/d=rels'"+
          "id='WPD-WWW.03313-p102-103'" +
          "tabindex='6'>" +
          "<div class='meta'>WPD/WWW/03313</div>" +
          "<div class='match-main'>" +
            "<div class='match-wrap'>" +
              "<div class='snippet startMore endMore'>" +
                "<div class='flag'></div>" +
                "<span class='context-left'>In diesem Beispiel ist zu sehen, dass die beiden Variablen a und b lediglich ihre Werte an" +
                " die Funktion </span><mark><mark class='class-2 level-1'>Dies </mark><mark class='class-1 level-0'><mark class='class-2 level-1'><mark class='class-3 level-2'>ist</mark>" +
                " ein</mark> Test</mark></mark><span class='context-right'> übergeben, aber im Gegensatz zu einem Referenzparamter dabei unverändert bleiben.</span></div>" + 
              "</div>"+
              "<!-- only inject via javascript! -->" +
             "</div>" + 
             "<p class='ref'><strong>Wertparameter</strong> by Hubi,Zwobot,4; published on 2005-03-28 as WWW.03313 (WPD)</p>" +
             "<!-- only inject via javascript! -->" +
           "</li>" + 
      "</div>"; 



  var snippet = "<span title=\"cnx/l:meist\">" +
      "  <span title=\"cnx/p:ADV\">" +
      "    <span title=\"cnx/syn:@PREMOD\">" +
      "      <span title=\"mate/l:meist\">" +
      "        <span title=\"mate/l:meist\">" +
      "          <span title=\"mate/p:ADV\">" +
      "            <span title=\"opennlp/p:ADV\">meist</span>" +
      "          </span>" +
      "        </span>" +
      "      </span>" +
      "    </span>" +
      "  </span>" +
      "</span>" +
      "<mark>" + 
      "<span title=\"cnx/l:deutlich\">" +
      "  <span title=\"cnx/p:A\">" +
      "    <span title=\"cnx/syn:@PREMOD\">" +
      "      <span title=\"mate/l:deutlich\">" +
      "        <span title=\"mate/m:degree:pos\">" +
      "          <span title=\"mate/p:ADJD\">" +
      "            <span title=\"opennlp/p:ADJD\">deutlich</span>" +
      "          </span>" +
      "        </span>" +
      "      </span>" +
      "    </span>" +
      "  </span>" +
      "</span>" +
      "</mark>" +
      "<span title=\"cnx/l:fähig\">" +
      "  <span title=\"cnx/l:leistung\">" +
      "    <span title=\"cnx/p:A\">" +
      "      <span title=\"cnx/p:ADJA\">" +
      "        <span title=\"cnx/syn:@NH\">" +
      "          <span title=\"mate/l:leistungsfähig\">" +
      "            <span title=\"mate/m:degree:comp\">" +
      "              <span title=\"mate/p:ADJD\">" +
      "                <span title=\"opennlp/p:ADJD\">leistungsfähiger</span>" +
      "              </span>" +
      "            </span>" +
      "          </span>" +
      "        </span>" +
      "      </span>" +
      "    </span>" +
      "  </span>" +
      "</span>";

  var treeSnippet =
      "<span class=\"context-left\"></span>" +
      "<span class=\"match\">" +
      "  <span title=\"xip/c:MC\">" +
      "    <span title=\"xip/c:TOP\">" +
      "      <span title=\"xip/c:PP\">" +
      "        <span title=\"xip/c:PREP\">Mit</span>" +
      "        <span title=\"xip/c:NP\">" +
      "          <span title=\"xip/c:DET\">dieser</span>" +
      "          <span title=\"xip/c:NPA\">" +
      "            <span title=\"xip/c:NOUN\">Methode</span>" +
      "          </span>" +
      "        </span>" +
      "      </span>" +
      "      <span title=\"xip/c:VERB\">ist</span>" +
      "      <mark>" +
      "        <span title=\"xip/c:NP\">" +
      "          <span title=\"xip/c:PRON\">es</span>" +
      "        </span>" +  
      "        <span title=\"xip/c:AP\">" +
      "          <span title=\"xip/c:ADV\">nun</span>" +
      "          <span title=\"xip/c:ADJ\">möglich</span>" +
      "        </span>" +
      "      </mark>" +
      "      <span title=\"xip/c:ADV\">z. B.</span>" +
      "      <span title=\"xip/c:NPA\">" +
      "        <span title=\"xip/c:NP\">" +
      "          <span title=\"xip/c:NOUN\">Voice</span>" +
      "        </span>" +
      "      </span>" + "(" +
      "      <span title=\"xip/c:INS\">" +
      "        <span title=\"xip/c:NPA\">" +
      "          <span title=\"xip/c:NP\">" +
      "            <span title=\"xip/c:NOUN\">Sprache</span>" +
      "          </span>" +
      "        </span>" +
      "      </span>" + ")" +
      "      <span title=\"xip/c:VERB\">bevorzugt</span>" +
      "      <span title=\"xip/c:PP\">" +
      "        <span title=\"xip/c:PREP\">in</span>" +
      "        <span title=\"xip/c:NP\">" +
      "          <span title=\"xip/c:PRON\">der</span>" +
      "        </span>" +
      "        <span title=\"xip/c:NPA\">" +
      "          <span title=\"xip/c:NP\">" +
      "            <span title=\"xip/c:NOUN\">Bridge</span>" +
      "          </span>" +
      "        </span>" +
      "      </span>" +
      "      <span title=\"xip/c:INFC\">" +
      "        <span title=\"xip/c:INS\">" +
      "          <span title=\"xip/c:VERB\">weiterzugeben</span>" +
      "        </span>" +
      "      </span>" +
      "    </span>" +
      "  </span>" +
      "</span>" +
      "<span class=\"context-right\"></span>";
  
  KorAP.API.getTextInfo = function (doc, param, cb) {
    cb(textInfo);
  };

    // Override getMatchInfo API call
    KorAP.API.getMatchInfo = function (x, param, cb) {
      if (param['spans'] === undefined || param['spans'] === false)
        cb({ "snippet": snippet });
      else
        cb({ "snippet": treeSnippet });
    };

    var textInfo = {
        "@context":"http:\/\/korap.ids-mannheim.de\/ns\/KoralQuery\/v0.3\/context.jsonld",
        "document":{
          "@type":"koral:document",
          "fields":[
            {
              "@type":"koral:field",
              "key":"editor",
              "type":"type:store",
              "value":"wikipedia.org"
            },
            {
              "@type":"koral:field",
              "key":"textSigle",
              "type":"type:string",
              "value":"WPD15\/264\/58336"
            },
            {
              "@type":"koral:field",
              "key":"author",
              "type":"type:text",
              "value":"Sprachpfleger, u.a."
            },
            {
              "@type":"koral:field",
              "key":"docSigle",
              "type":"type:string",
              "value":"WPD15\/264"
            },
            {
              "@type":"koral:field",
              "key":"textTypeArt",
              "type":"type:string",
              "value":"Enzyklopädie-Artikel"
            },
            {
              "@type":"koral:field",
              "key":"language",
              "type":"type:string",
              "value":"de"
            },
            {
              "@type":"koral:field",
              "key":"docTitle",
              "type":"type:text",
              "value":"Wikipedia, Artikel mit Anfangszahl 2, Teil 64"
            },
            {
              "@type":"koral:field",
              "key":"textType",
              "type":"type:string",
              "value":"Enzyklopädie"
            },
            {
              "@type":"koral:field",
              "key":"availability",
              "type":"type:string",
              "value":"CC-BY-SA"
            },
            {
              "@type":"koral:field",
              "key":"foundries",
              "type":"type:keywords",
              "value":[
                "corenlp",
                "corenlp\/constituency",
                "corenlp\/morpho",
                "corenlp\/sentences",
                "dereko",
                "dereko\/structure",
                "dereko\/structure\/base-sentences-paragraphs-pagebreaks",
                "opennlp",
                "opennlp\/morpho",
                "opennlp\/sentences"
              ]
            },
            {
              "@type":"koral:field",
              "key":"creationDate",
              "type":"type:date",
              "value":"2015-04-17"
            },
            {
              "@type":"koral:field",
              "key":"title",
              "type":"type:text",
              "value":"22:43 – Das Schicksal hat einen Plan"
            },
            {
              "@type":"koral:field",
              "key":"pubDate",
              "type":"type:date",
              "value":"2015-05-01"
            },
            {
              "@type":"koral:field",
              "key":"reference",
              "type":"type:store",
              "value":"22:43 – Das Schicksal hat einen Plan, In: Wikipedia - URL:http:\/\/de.wikipedia.org\/wiki\/22:43_–_Das_Schicksal_hat_einen_Plan: Wikipedia, 2015"
            },
            {
              "@type":"koral:field",
              "key":"textClass",
              "type":"type:keywords",
              "value":["kultur","film"]
            },
            {
              "@type":"koral:field",
              "key":"tokenSource",
              "type":"type:store",
              "value":"base#tokens"
            },
            {
              "@type":"koral:field",
              "key":"publisher",
              "type":"type:store",
              "value":"Wikipedia"
            },
            {
              "@type":"koral:field",
              "key":"layerInfos",
              "type":"type:store",
              "value":"corenlp\/c=spans corenlp\/p=tokens corenlp\/s=spans dereko\/s=spans opennlp\/p=tokens opennlp\/s=spans"
            },
            {
              "@type":"koral:field",
              "key":"pubPlace",
              "type":"type:string",
              "value":"URL:http:\/\/de.wikipedia.org"
            },
            {
              "@type":"koral:field",
              "key":"corpusTitle",
              "type":"type:text",
              "value":"Wikipedia"
            },
            {
              "@type":"koral:field",
              "key":"corpusEditor",
              "type":"type:store",
              "value":"wikipedia.org"
            },
            {
              "@type":"koral:field",
              "key":"corpusSigle",
              "type":"type:string",
              "value":"WPD15"
            }
          ]
        }
      };
  let template = document.createElement('template');
  let html = introKorAP.trim(); // Do not return a text node of whitespace as the result
  template.innerHTML = html;
  let intrkorap = template.content;
  
  let resulttemplate = document.createElement('template');
  let htmlZwei = resultkorap.trim(); 
  resulttemplate.innerHTML = resultkorap;
  var resultkor = resulttemplate.content;
 
  let noresulttemplate = document.createElement('template');
  noresultkorap.trim(); 
  noresulttemplate.innerHTML = noresultkorap;
  var noresultkor = noresulttemplate.content;

  resultkor.querySelector('#search > ol > li:not(.active)').addEventListener('click', function (e) {
    if (this._match !== undefined)
      this._match.open();
    else {
      new matchClass(this).open();
    }
  });
  
  let vc= new vcClass().fromJson({
    '@type' : 'koral:doc',
    'key' : 'title', 
    'match': 'match:eq',
    'value' : 'TestTour!',
    'type'  : 'type:string'      
  });
  
  KorAP.vc = vc;

  describe('KorAP.GuidedTour', function(){

    afterAll(function () {
      KorAP.API.getMatchInfo = undefined;
      var body = document.body;
      var i = body.children.length - 1;
      while (i >= 0) {
        if (body.children[i].nodeType && body.children[i].nodeType === 1) {
          body.removeChild(body.children[i]);
        };
        i--;
      };
    })
    
    KorAP.Hint = new hintClass({inputField: intrkorap.getElementById("q-field")});

    it('IDs and classes, that are needed for the guided tour should be in existence', function(){
      //gTstartSearch
      expect(intrkorap.querySelector('#searchbar')).not.toBeNull();
      expect(intrkorap.querySelector('#q-field')).not.toBeNull();
      expect(intrkorap.querySelector('#hint')).not.toBeNull();
      expect(intrkorap.querySelector('#vc-choose')).not.toBeNull();     
      expect(intrkorap.querySelector('#vc-view')).not.toBeNull();
      expect(intrkorap.querySelector('#vc-view * .doc')).not.toBeNull();
      expect(intrkorap.querySelector('#ql-field').parentNode).not.toBeNull();
      expect(intrkorap.querySelector('#glimpse').parentNode).not.toBeNull();
      expect(intrkorap.querySelector('#view-tutorial')).not.toBeNull();
      expect(intrkorap.querySelector('#qsubmit')).not.toBeNull();
      let show = document.createElement('div');
      show.appendChild(vc.element());
      let statbut = show.querySelector('.statistic');
      expect(statbut).not.toBeNull();
      statbut.click();
      expect(show.querySelector('.stattable')).not.toBeNull();
      let docUnspec = document.createElement('div');
      let doc = new docClassUnspec();
      docUnspec.append(doc.element());
      let vcbut = docUnspec.querySelector('.doc > span');
      vcbut.click(); 
      expect(docUnspec.querySelector('.menu.roll')).not.toBeNull();  
      
      //IDs and classes, that are needed for the second guided tour(gTshowResults()) should be in existence, too
      expect(resultkor.querySelector('#search')).not.toBeNull();
      expect(resultkor.querySelector('#search > ol > li')).not.toBeNull();
      resultkor.querySelector("#search > ol > li").click();      
      expect(resultkor.querySelector('.action > .metatable')).not.toBeNull();
      resultkor.querySelector(".metatable").click();
      expect(resultkor.querySelector('.view.metatable')).not.toBeNull();
      expect(resultkor.querySelector('.action > .info')).not.toBeNull();
      resultkor.querySelector(".info").click();
      expect(resultkor.querySelector('.view.tokentable')).not.toBeNull();
      expect(resultkor.querySelector('.tree')).not.toBeNull(); 

    });
 
   it('Guided Tour should be started and display steps and labels in the right order', async function(){
    
     let vcpanel = intrkorap.getElementById("vc-view");
     vcpanel.appendChild(vc.element());
     let searchTour = tourClass.gTstartSearch(intrkorap);
     await searchTour.start();
     let totalSteps = searchTour.stepCount;
     let welc = document.createElement("DIV");
     welc.innerHTML = loc.TOUR_welc;
     expect(document.querySelector(".introjs-tooltiptext").textContent).toEqual(welc.textContent);
     expect(document.querySelector(".introjs-prevbutton").textContent).toEqual(loc.TOUR_lprev);
     expect(document.querySelector(".introjs-nextbutton").textContent).toEqual(loc.TOUR_lnext);
     expect(document.querySelector(".introjs-skipbutton")).toBeDefined();
     await searchTour.exit();
     
     let show = document.createElement('div');
     show.appendChild(vc.element());
     let statbut = show.querySelector('.statistic');
     statbut.click();
     let corpstat = show.querySelector('.stattable');
     intrkorap.appendChild(corpstat);
     
     for(let i = 2; i <= totalSteps; i++){
       await searchTour.goToStepNumber(i);
       if(i ==3){
         //Test for equality. Ignore HTML-Tags, replace down arrow.
         expect(document.querySelector(".introjs-tooltiptext").textContent).toEqual((searchTour.testIntros[i-1]).replace(/(<([^>]+)>)/ig,"").replace("&darr;","↓"));
       }
       else{
         //Test for equality. Ignore HTML-Tags.
         expect(document.querySelector(".introjs-tooltiptext").textContent).toEqual((searchTour.testIntros[i-1]).replace(/(<([^>]+)>)/ig,""));
       }
       switch(i){
       case 4:
         expect(intrkorap.querySelector('#hint')).not.toBeNull(); 
         expect(KorAP.Hint).not.toBeNull();
         expect(KorAP.Hint.active().dontHide).toBe(true); 
         expect(KorAP.Hint._active).not.toBeNull();
         break;
       case 5:
         expect(KorAP.Hint._active).toBeNull();
         break;
       case 6:
          expect(KorAP._vcKeyMenu.dontHide).toBe(false); 
         break;
      case 7:
         expect(KorAP._vcKeyMenu.dontHide).toBe(true); 
         break;
        case 8:
          expect(KorAP._vcKeyMenu.dontHide).toBe(false);
          
          break;
       case totalSteps:
         expect(document.querySelector(".introjs-donebutton").textContent).toEqual(loc.TOUR_ldoneSearch);
         expect(document.querySelector(".introjs-prevbutton").textContent).toEqual(loc.TOUR_lprev);
         expect(document.querySelector(".introjs-skipbutton")).toBeDefined();
         break;
       }
       await searchTour.exit();
    } 
      
    
     let resultTour = tourClass.gTshowResults(resultkor);
     KorAP.session = new sessionClass('KalamarJSDem'); 
     
     await resultTour.start(resultkor);
     let totalStepsR = resultTour.stepCount;
     expect(document.querySelector(".introjs-tooltiptext").textContent).toEqual(loc.TOUR_kwic);
     expect(document.querySelector(".introjs-prevbutton").textContent).toEqual(loc.TOUR_lprev);
     expect(document.querySelector(".introjs-nextbutton").textContent).toEqual(loc.TOUR_lnext);
     expect(document.querySelector(".introjs-skipbutton")).toBeDefined();
     await resultTour.exit();

     for(let i = 2; i <= totalStepsR; i++){
       await resultTour.goToStepNumber(i);
       expect(document.querySelector(".introjs-tooltiptext").textContent).toEqual(resultTour.testIntros[i-1]);
       if(i == totalStepsR){
        expect(document.querySelector(".introjs-donebutton").textContent).toEqual(loc.TOUR_ldone);  
       } 
       await resultTour.exit();
     } 
   });

   it('Guided Tour should gracefully stop, if no results are retrieved', async function(){
    let resultTour = tourClass.gTshowResults(noresultkor);
    KorAP.session = new sessionClass('KalamarJSDem'); 
    await resultTour.start(noresultkor);
    expect(document.querySelector(".introjs-donebutton").textContent).toEqual(loc.TOUR_ldone);  
    await resultTour.exit();
  });

   it('Guided Tour should hide Hint if aborted',  async function(){
     let tourAbort = tourClass.gTstartSearch(intrkorap);
     await tourAbort.start(); 
     expect(KorAP.Hint._active).toBeNull();
     expect(document.querySelector(".introjs-skipbutton")).not.toBeNull();
     await tourAbort.goToStepNumber(4);
     expect(KorAP.Hint._active).not.toBeNull()
     expect(KorAP.Hint.active().dontHide).toBe(true);
     await tourAbort.exit();
     expect(KorAP.Hint._active).toBeNull();
   });

   it('Guided Tour should hide vcKeyMenu if aborted',  async function(){
     let tourAbort = tourClass.gTstartSearch(intrkorap);
     await tourAbort.start(); 
     expect(KorAP._vcKeyMenu.dontHide).toBe(false);
     await tourAbort.goToStepNumber(6);
     expect(KorAP._vcKeyMenu.dontHide).toBe(false);
     await tourAbort.goToStepNumber(7);
     expect(KorAP._vcKeyMenu.dontHide).toBe(true);
     await tourAbort.exit();
     expect(KorAP._vcKeyMenu.dontHide).toBe(false);
   });
   
   it('Guided Tour should hide vcKeyMenu in the next step ',  async function(){
     let tourNext = tourClass.gTstartSearch(intrkorap);
     await tourNext.start(); 
     expect(KorAP._vcKeyMenu.dontHide).toBe(false);
     await tourNext.goToStepNumber(7);
     expect(KorAP._vcKeyMenu.dontHide).toBe(true);
     await tourNext.goToStepNumber(8);
     expect(KorAP._vcKeyMenu.dontHide).toBe(false);
   });

   
   
  });
