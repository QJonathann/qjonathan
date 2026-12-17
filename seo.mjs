// Shared by the offline preview and the GitHub Pages build.
export const defaultSite='https://qjonathan.pl/';
export const routes={
  'index.html':'',
  'index-pl.html':'pl/',
  'ekg.html':'projects/ecg-analysis/',
  'ekg-pl.html':'pl/projekty/analiza-ekg/',
  'usv.html':'projects/ultrasonic-vocalisations/',
  'usv-pl.html':'pl/projekty/wokalizacje-ultradzwiekowe/'
};
const person='Jonathan Ciupera Ferro';
const info={
  'index.html':['Jonathan Ciupera Ferro — Medical Engineering',
    'I study medical engineering at Rzeszów University of Technology. Explore my work on ECG analysis, ultrasonic signals and my MRI placement.'],
  'index-pl.html':['Jonathan Ciupera Ferro — Inżynieria w medycynie',
    'Studiuję Inżynierię w Medycynie na Politechnice Rzeszowskiej. Poznaj moje projekty z analizy EKG i ultradźwięków oraz praktyki w pracowni rezonansu.'],
  'ekg.html':['ECG analysis with AI | Jonathan Ciupera Ferro',
    'I led a student team developing software for ECG analysis at Rzeszów University of Technology. I now explore AI models for ECG analysis independently.'],
  'ekg-pl.html':['Analiza EKG z wykorzystaniem sztucznej inteligencji | Jonathan Ciupera Ferro',
    'Na Politechnice Rzeszowskiej kierowałem zespołem tworzącym program do analizy EKG. Dziś samodzielnie rozwijam ten kierunek, wykorzystując modele SI.'],
  'usv.html':['Ultrasonic signals in schizophrenia research | Jonathan Ciupera Ferro',
    'My engineering thesis explores ultrasonic animal vocalisations in schizophrenia research. A synthetic signal illustrates how frequency changes over time.'],
  'usv-pl.html':['Ultradźwięki w badaniach nad schizofrenią | Jonathan Ciupera Ferro',
    'W pracy inżynierskiej analizuję wokalizacje ultradźwiękowe zwierząt w badaniach nad schizofrenią. Na syntetycznym sygnale pokazuję zmiany częstotliwości.']
};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function metadata(doc,file,base){
  const [title,description]=info[file];
  const key=file.split(/[.-]/)[0],home=key==='index',pl=file.endsWith('-pl.html'),lang=pl?'pl':'en';
  const absolute=path=>new URL(path,base).href;
  const url=absolute(routes[file]), website=absolute('#website'),who=absolute('#jonathan-ciupera-ferro');
  const cover=absolute('share-'+key+'-'+lang+'.png');
  const page={'@type':home?'ProfilePage':'WebPage','@id':url+'#page',url,name:title,description,
    inLanguage:lang,isPartOf:{'@id':website},author:{'@id':who}};
  const graph=[
    {'@type':'WebSite','@id':website,url:base.href,name:person,inLanguage:['en','pl'],publisher:{'@id':who}},
    {'@type':'Person','@id':who,name:person,givenName:'Jonathan',familyName:'Ciupera Ferro',
      url:base.href,sameAs:['https://www.linkedin.com/in/jonathan-ciupera-ferro/','https://github.com/QJonathann'],
      affiliation:{'@type':'CollegeOrUniversity',name:pl?'Politechnika Rzeszowska':'Rzeszów University of Technology'},
      description:pl?'Student Inżynierii w Medycynie na Politechnice Rzeszowskiej.':'Medical engineering student at Rzeszów University of Technology.'},
    page
  ];
  if(home)page.mainEntity={'@id':who};
  else{
    const work=url+'#project';
    page.mainEntity={'@id':work};
    graph.push({'@type':'CreativeWork','@id':work,name:doc.match(/<h1>([^<]+)<\/h1>/)[1],description,
      url,inLanguage:lang,contributor:{'@id':who},subjectOf:{'@type':'DigitalDocument',encodingFormat:'application/pdf',
      inLanguage:lang,url:absolute(key.toUpperCase()+'-'+lang.toUpperCase()+'.pdf')}});
  }
  const ld=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  const values={'description':description,'og:description':description,'twitter:description':description,
    'og:title':title,'twitter:title':title,'og:url':url,'og:image':cover,'twitter:image':cover};
  return doc.replace(/<title>.*?<\/title>/,'<title>'+escape(title)+'</title>')
    .replace(/<meta (name|property)="([^"]+)" content="[^"]*">/g,(tag,k,n)=>Object.hasOwn(values,n)?'<meta '+k+'="'+n+'" content="'+escape(values[n])+'">':tag)
    .replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+escape(url)+'">')
    .replace(/(<link rel="alternate" hreflang="([^"]+)" href=")[^"]+"/g,(_,prefix,l)=>prefix+escape(absolute(routes[key+(l==='pl'?'-pl':'')+'.html']))+'"')
    .replace(/ *<script type="application\/ld\+json">[\s\S]*?<\/script>\r?\n/g,'')
    .replace('</head>','  <script type="application/ld+json">'+ld+'</script>\n</head>');
}

