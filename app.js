const $=id=>document.getElementById(id),E=Engine;
const demoA="order_id,customer,amount,status\nORD-1001,Aarya,1250,paid\nORD-1002,Dev,890,pending\nORD-1003,Isha,450,paid\nORD-1004,Ravi,2100,paid\nORD-1005,Meera,740,pending\nORD-1006,Nikhil,320,paid\nORD-1007,Ananya,1550,paid";
const demoB="order_id,customer,amount,status\nORD-1001,Aarya,1250,paid\nORD-1002,Dev,890,paid\nORD-1003,Isha,500,paid\nORD-1004,Ravi,2100,paid\nORD-1006,Nikhil,320,paid\nORD-1007,Ananya,1550,paid\nORD-1008,Sara,960,pending";
let A=null,B=null,out=null,filter="ALL",chosen=null,page=0,visible=[];const pageSize=7,types=["ALL","MATCHED","CHANGED","ADDED","REMOVED"];
const labels={ALL:"Total records",MATCHED:"Matched",CHANGED:"Changed",ADDED:"Target only",REMOVED:"Source only"};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function notice(text,error=false){$("notice").textContent=text;$("notice").className=error?"error":"";}
function clear(){out=null;chosen=null;filter="ALL";page=0;$("search").value="";render();}
function load(text,name,side){let data=E.parseCSV(text);if(side==="A")A=data;else B=data;$("name"+side).textContent=name;$("meta"+side).textContent=data.records.length+" records · "+data.headers.length+" columns";clear();keys();notice("Ready to compare when both files and a shared key are selected.");}
function keys(){const key=$("key"),old=key.value;key.replaceChildren(new Option("Select key",""));if(A&&B){for(const h of A.headers.filter(x=>B.headers.includes(x)))key.add(new Option(h,h));if([...key.options].some(o=>o.value===old)&&old)key.value=old;else if(key.options.length>1)key.selectedIndex=1;} $("run").disabled=!(A&&B&&key.value);}
function compare(){try{out=E.reconcile(A,B,$("key").value);filter="ALL";page=0;chosen=out.results.find(r=>r.status==="CHANGED")||out.results[0]||null;notice("Comparison complete · exact values compared in shared non-key columns.");render();}catch(err){clear();notice(err.message,true);}}
function setFilter(type){filter=type;page=0;render();}
function badge(s){return el("span",s,"badge "+s);}
function render(){
 const records=out?.results||[];const metrics=$("metrics"),tabs=$("filters");metrics.replaceChildren();tabs.replaceChildren();
 for(const type of types){const n=type==="ALL"?records.length:records.filter(r=>r.status===type).length;const m=el("button",undefined,"metric "+(filter===type?"active":""));m.append(el("span",labels[type].toUpperCase()),el("strong",n,type),el("small",type==="ALL"?"Unique record keys":type==="MATCHED"?"Identical shared fields":type==="CHANGED"?"Different field values":type==="ADDED"?"New in target":"Missing from target"));m.onclick=()=>setFilter(type);metrics.append(m);const t=el("button",type==="ALL"?"All":labels[type],filter===type?"active":"");t.onclick=()=>setFilter(type);tabs.append(t);}
 const q=$("search").value.toLowerCase();visible=records.filter(r=>(filter==="ALL"||r.status===filter)&&r.id.toLowerCase().includes(q));page=Math.min(page,Math.max(0,Math.ceil(visible.length/pageSize)-1));if(chosen&&!visible.includes(chosen))chosen=visible[0]||null; else if(!chosen&&visible.length)chosen=visible[0];const body=$("rows");body.replaceChildren();
 for(const r of visible.slice(page*pageSize,(page+1)*pageSize)){let tr=el("tr",undefined,r===chosen?"selected":"");tr.dataset.id=r.id;tr.tabIndex=0;let stat=el("td");stat.append(badge(r.status));tr.append(el("td",r.id),stat,el("td",r.changes.join(", ")||"—"));tr.onclick=()=>{chosen=r;render();};tr.onkeydown=e=>{if(e.key==="Enter"){chosen=r;render();}};body.append(tr);}
 if(!visible.length){let tr=el("tr"),td=el("td",out?"No matching records.":"Import two CSV files or load the demo.","empty");td.colSpan=3;tr.append(td);body.append(tr);}
 $("pageInfo").textContent=visible.length?"Showing "+(page*pageSize+1)+"–"+Math.min((page+1)*pageSize,visible.length)+" of "+visible.length:"0 records";$("prev").disabled=page===0;$("next").disabled=(page+1)*pageSize>=visible.length;$("export").disabled=!visible.length;
 if(chosen&&!visible.includes(chosen))chosen=visible[0]||null;
 $("schema").textContent=out?"Schema: "+out.common.length+" shared value fields · "+(out.sourceOnly.length?"Source only: "+out.sourceOnly.join(", "):"No source-only columns")+" · "+(out.targetOnly.length?"Target only: "+out.targetOnly.join(", "):"No target-only columns"):"";
 $("detailTitle").textContent=chosen?"Record "+chosen.id:"Record detail";$("detailStatus").replaceChildren();const detail=$("detail");detail.replaceChildren();
 if(!chosen){detail.append(el("p","Select a result to see source and target values.","empty"));return;}
 $("detailStatus").append(badge(chosen.status));const grid=el("div",undefined,"detailgrid");for(const h of ["FIELD","SOURCE","TARGET"])grid.append(el("div",h,"dh"));
 const cols=[...new Set([...A.headers,...B.headers])];for(const col of cols){let l=chosen.left&&Object.hasOwn(chosen.left,col)?chosen.left[col]:undefined,r=chosen.right&&Object.hasOwn(chosen.right,col)?chosen.right[col]:undefined;const changed=chosen.changes.includes(col)||l!==r;grid.append(el("div",col),el("div",l===undefined?"—":l,changed?"diff":""),el("div",r===undefined?"—":r,changed?"diff":""));}
 detail.append(grid);
}
for(const side of ["A","B"]){$("file"+side).onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error("Select a CSV file up to 5 MB.");load(await f.text(),f.name,side);}catch(err){notice(err.message,true);}finally{e.target.value="";}};}
$("demo").onclick=()=>{load(demoA,"orders_before.csv","A");load(demoB,"orders_after.csv","B");$("key").value="order_id";compare();};
$("key").onchange=()=>{clear();$("run").disabled=!$("key").value;notice("Key changed. Run comparison again.");};
$("run").onclick=compare;$("search").oninput=()=>{page=0;render();};$("prev").onclick=()=>{page--;render()};$("next").onclick=()=>{page++;render()};
$("export").onclick=()=>{if(!visible.length)return;const url=URL.createObjectURL(new Blob([E.exportCSV(visible,$("key").value)],{type:"text/csv;charset=utf-8"}));const a=el("a");a.href=url;a.download="databridge-reconciliation.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
keys();render();if(new URLSearchParams(location.search).has("demo"))$("demo").click();



