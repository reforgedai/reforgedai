/* The reference pages keep their text in the HTML; this adds the shared header and footer behavior. */
RF.part('Ref', '<div class="pg" style="font-family: \'Alegreya Sans\', \'Trebuchet MS\', sans-serif; color: #efe5cf; background: #0d1516; font-size: 18px; line-height: 1.5; overflow-x: clip"><dc-import name="Header" current="' + (location.pathname.indexOf('owasp') < 0 ? 'Nist' : 'Owasp') + '"></dc-import>' + document.querySelector('main').outerHTML + '<dc-import name="Footer"></dc-import></div>', class extends RF.Logic { renderVals() { return {}; } });
RF.start('Ref');
