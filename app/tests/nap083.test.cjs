// nap083: nagłówek, stopka i logo są czytane z relacji wzoru także wtedy, gdy atrybut Target stoi przed Type
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PizZip=require('pizzip');
const W=require('../../moduly/word/word.js');W.biblioteki({PizZip});

const JPG=Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==','base64'); // próbka bajtów JPEG
function wzor(docRels,headerRels){
  const z=new PizZip();
  z.file("word/_rels/document.xml.rels",docRels);
  if(headerRels)z.file("word/_rels/header1.xml.rels",headerRels);
  z.file("word/header1.xml",'<w:body><w:p><w:r><w:t>AOV Operation Test</w:t></w:r></w:p></w:body>');
  z.file("word/footer1.xml",'<w:body><w:p><w:r><w:t>Stopka OEST</w:t></w:r></w:p></w:body>');
  z.file("word/media/logo1.jpeg",JPG);
  return z.generate({type:"uint8array"});
}
const NAGLOWEK_T='<Relationship Id="rId1" Target="header1.xml" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header"/>';
const STOPKA_T='<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>';
const OBRAZ_T='<Relationship Id="rId1" Target="media/logo1.jpeg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image"/>';

test('nagłówek z Targetem przed Type i stopka z Type przed Targetem są czytane',()=>{
  const i=W.info(wzor(NAGLOWEK_T+STOPKA_T,null));
  assert.equal(i.headerText,'AOV Operation Test');
  assert.equal(i.footerText,'Stopka OEST');
});
test('logo z relacji nagłówka z Targetem przed Type',()=>{
  const i=W.info(wzor(NAGLOWEK_T,OBRAZ_T));
  assert.equal(i.logoType,'JPEG');
  assert.ok(Buffer.from(i.logo).equals(JPG));
});
