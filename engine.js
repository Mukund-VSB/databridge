(function(root){
function parseCSV(text){
 text=String(text).replace(/^\uFEFF/,"");let rows=[],row=[],cell="",quoted=false,closed=false;
 const push=()=>{row.push(cell);cell="";closed=false;};
 const end=()=>{push();if(row.some(v=>v!==""))rows.push(row);row=[];};
 for(let i=0;i<text.length;i++){
  let c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
  if(c===','){push();continue;}if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;end();continue;}
  if(closed)throw Error("Unexpected text after closing quote.");
  if(c==='"'){if(cell!=="")throw Error("Unexpected quote in an unquoted field.");quoted=true;}else cell+=c;
 }
 if(quoted)throw Error("Unclosed CSV quote.");if(row.length||cell!==""||closed)end();
 if(!rows.length)throw Error("CSV is empty.");
 const headers=rows.shift().map(x=>x.trim());if(headers.some(x=>!x)||new Set(headers).size!==headers.length)throw Error("Header names must be unique and nonempty.");
 const records=rows.map((r,i)=>{if(r.length!==headers.length)throw Error("Record "+(i+2)+" has "+r.length+" fields; expected "+headers.length+".");return Object.fromEntries(headers.map((h,j)=>[h,r[j]]));});
 return {headers,records};
}
function reconcile(a,b,key){
 if(!a.headers.includes(key)||!b.headers.includes(key))throw Error("Select a shared key column.");
 const common=a.headers.filter(h=>b.headers.includes(h)&&h!==key);
 function index(data,name){const m=new Map();for(const row of data.records){const id=row[key];if(!id.trim())throw Error(name+" contains a blank key.");if(m.has(id))throw Error(name+" has duplicate key: "+id);m.set(id,row);}return m;}
 const A=index(a,"Source"),B=index(b,"Target"),results=[];
 for(const id of new Set([...A.keys(),...B.keys()])){
 const left=A.get(id),right=B.get(id);let status,changes=[];
 if(!left)status="ADDED";else if(!right)status="REMOVED";else{changes=common.filter(h=>left[h]!==right[h]);status=changes.length?"CHANGED":"MATCHED";}
 results.push({id,status,changes,left,right});
 }
 return {results,common,sourceOnly:a.headers.filter(h=>!b.headers.includes(h)),targetOnly:b.headers.filter(h=>!a.headers.includes(h))};
}
function exportCSV(rows,key){
 const safe=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 return [[key,"status","changed_columns","source_record","target_record"],...rows.map(r=>[r.id,r.status,r.changes.join("; "),r.left?JSON.stringify(r.left):"",r.right?JSON.stringify(r.right):""])].map(r=>r.map(safe).join(",")).join("\r\n");
}
const api={parseCSV,reconcile,exportCSV};if(typeof module!=="undefined")module.exports=api;else root.Engine=api;
})(globalThis);
