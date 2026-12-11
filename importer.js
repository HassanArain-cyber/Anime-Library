function fieldKey(v){return String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'')}

function ratingText(v){if(v==null)return '';if(typeof v==='number')return Number.isFinite(v)?String(v):'';if(typeof v==='string')return v.trim().slice(0,60);if(typeof v==='object'){const n=v.value??v.score??v.rating,m=v.max??v.scale??v.outOf;return n!=null?ratingText(n)+(m!=null?'/'+ratingText(m):''):''}return ''}

function importRecord(x){
 if(typeof x==='string')return {name:x.trim()};if(!x||typeof x!=='object'||Array.isArray(x))return null;
 const f=Object.fromEntries(Object.entries(x).map(([k,v])=>[fieldKey(k),v])),get=(...ks)=>{for(const k of ks){const v=f[fieldKey(k)];if(v!=null&&v!=='')return v}return ''};
 let name=get('name','title','animeName','animeTitle','seriesTitle','seriesName','englishTitle','titleEnglish','anime','showTitle','mediaTitle')||x.media?.title;
 if(name&&typeof name==='object')name=name.english||name.romaji||name.userPreferred||name.native||name.title||name.name;
 if(typeof name!=='string'||!name.trim())return null;
 let characters=get('characters','characterNames','characterName','character','mainCharacters','mainCharacter','charaNames','charaName','chara','cast');if(characters&&typeof characters==='object'&&!Array.isArray(characters))characters=Object.values(characters);
 if(Array.isArray(characters))characters=characters.map(v=>typeof v==='string'?v:(typeof v?.name==='string'?v.name:v?.name?.full||v?.character?.name||v?.fullName||'')).filter(Boolean).join(', ');
 const rating=ratingText(get('rating','myRating','personalRating','userRating','myScore','score','stars','animeRating','userScore','ratingValue')),scale=get('ratingScale','maxRating','scoreScale','ratingMax','outOf'),status=get('status','watchStatus','watchingStatus','myStatus');
 const states={completed:'Completed',watching:'Watching',current:'Watching',plantowatch:'Plan to watch',planning:'Plan to watch',onhold:'On hold',paused:'On hold',dropped:'Dropped',unsorted:'Unsorted'};
 const image=get('image','cover','poster','coverImage','imageUrl','posterUrl','coverUrl'),custom=get('customImage','image2','characterImage','characterImageUrl','customImageUrl');
 return {...x,name:name.trim(),characters:typeof characters==='string'?characters:'',rating:rating&&scale&&!/[\/%]/.test(rating)?rating+'/'+ratingText(scale):rating,genres:get('genres','genre'),category:get('category','type','format'),year:get('year','releaseYear'),status:states[fieldKey(status)]||status,image:typeof image==='string'?image:image?.large||image?.url||'',customImage:typeof custom==='string'?custom:'',malId:get('malId','mal_id','myAnimeListId')||x.media?.idMal||null}
}

function csvRows(text,delimiter){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c}else if(c==='"'&&!cell){quoted=true}else if(c===delimiter){row.push(cell.trim());cell=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell.trim());if(row.some(Boolean))rows.push(row);row=[];cell=''}else cell+=c}
 if(quoted)throw Error('Unclosed CSV quote.');row.push(cell.trim());if(row.some(Boolean))rows.push(row);return rows
}

function parseImport(raw,filename){
 const text=raw.replace(/^\uFEFF/,'').trim(),ext=filename.toLowerCase().split('.').pop();if(!text)throw Error('File is empty.');
 if(ext==='json'||/^[\[{]/.test(text)){const x=JSON.parse(text);function locate(v,depth=0){if(depth>6||!v)return null;if(Array.isArray(v)){if(v.length&&v.every(a=>a&&Array.isArray(a.entries)))return v.flatMap(a=>a.entries);return v}if(typeof v!=='object')return null;for(const k of ['items','animelist','animes','anime','entries','records','watchlist','collection','data','library','lists','media','results','shows','backup']){const match=Object.keys(v).find(n=>fieldKey(n)===k);if(match){const found=locate(v[match],depth+1);if(found)return found}}return importRecord(v)?[v]:null}const rows=locate(x);if(!rows)throw Error('No recognizable anime list in JSON.');return rows}
 const first=text.split(/\r?\n/,1)[0];
 if(ext==='csv'||first.includes('\t')||/^(?:title|name|anime(?:[ _]?name|[ _]?title)?)[,;\t]/i.test(first)){const variants=[',',';','\t'].map(d=>{try{return {d,n:csvRows(first,d)[0]?.length||0}}catch{return {d,n:0}}}).sort((a,b)=>b.n-a.n),rows=csvRows(text,variants[0].d);if(!rows.length)return [];const header=rows[0];if(header.some(v=>['name','title','animename','animetitle','seriestitle','englishtitle','anime'].includes(fieldKey(v))))return rows.slice(1).map(row=>Object.fromEntries(header.map((h,i)=>[h,row[i]??''])));return rows.map(row=>({name:row[0],rating:row[1]||'',characters:row.slice(2).join(', ')}))}
 if(/^\s*(?:\d+[.)]\s*)?(?:title|name|anime(?: name| title)?)\s*:/im.test(text)){const rows=[];let current=null;for(const line of text.split(/\r?\n/)){const m=line.match(/^\s*(?:\d+[.)]\s*)?([^:]+):\s*(.*)$/);if(!m)continue;const k=fieldKey(m[1]);if(['name','title','animename','animetitle','anime'].includes(k)){if(current)rows.push(current);current={name:m[2]}}else if(current)current[m[1].trim()]=m[2]}if(current)rows.push(current);return rows}
 return text.split(/\r?\n/).map(l=>l.trim().replace(/^(?:\d+[.)]\s+|[-*]\s+)/,'')).filter(Boolean).map(l=>{const p=l.split('|').map(v=>v.trim());return {name:p[0],rating:p[1]||'',characters:p.slice(2).join(' | ')}})
}
