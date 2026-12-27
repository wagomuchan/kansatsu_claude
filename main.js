//輪ゴムちゃん観察日記
const PER_PAGE=6;
const YOUBI=["日","月","火","水","木","金","土"];

let tweets=[];
let page=0;


//日本時間で読む
function jst(d)
{
    let t=new Date(d.getTime()+9*60*60*1000);
    return {
        m:t.getUTCMonth()+1,
        day:t.getUTCDate(),
        w:YOUBI[t.getUTCDay()],
        hh:String(t.getUTCHours()).padStart(2,"0"),
        mm:String(t.getUTCMinutes()).padStart(2,"0"),
    };
}

async function load_tweets()
{
    let res=await fetch("data/tweets.json",{ cache:"no-cache" });
    if(res.ok==false){
        throw new Error("http "+res.status);
    }
    let r=await res.json();
    let now=Date.now();
    let list=[];
    for(let i=0;i<r.length;i++){
        let d=new Date(r[i].at);
        if(isNaN(d.getTime()) || !r[i].text){
            continue;//変なのはとばす
        }
        if(d.getTime()>now){
            continue;//未来はまだ
        }
        let more="";
        if(typeof r[i].more=="string" && /^[a-z0-9_-]+$/.test(r[i].more)){
            more=r[i].more;//記事
        }
        list.push({ d:d, text:String(r[i].text), more:more });
    }
    list.sort((a,b)=>b.d-a.d);
    return list;
}//finished

function make_el(tag, cls, text)
{
    let el=document.createElement(tag);
    if(cls){
        el.className=cls;
    }
    if(text!=undefined){
        el.textContent=text;
    }
    return el;
}

function show_page()
{
    let box=document.getElementById("list");
    box.innerHTML="";
    let n=tweets.length;
    let pages=Math.max(1,Math.ceil(n/PER_PAGE));
    if(page>=pages){
        page=pages-1;
    }

    if(n==0){
        box.appendChild(make_el("p","msg","まだ何も書いていません。"));
    }

    let last_day="";
    for(let i=page*PER_PAGE;i<Math.min(n,(page+1)*PER_PAGE);i++){
        let t=jst(tweets[i].d);
        let day=t.m+"月"+t.day+"日（"+t.w+"）";
        if(day!=last_day){
            box.appendChild(make_el("h2","day",day));
            last_day=day;
        }
        let e=make_el("div","entry");
        e.appendChild(make_el("span","time",t.hh+":"+t.mm));
        e.appendChild(make_el("p","",tweets[i].text));
        if(tweets[i].more){
            let a=make_el("a","more","くわしく →");
            a.href="article.html?k="+tweets[i].more;
            e.appendChild(a);
        }
        box.appendChild(e);
    }

    document.getElementById("page_no").textContent="- "+(page+1)+" -";
    //新しいのが前
    document.getElementById("prev").disabled= page==0;
    document.getElementById("next").disabled= page>=pages-1;
    document.getElementById("count").textContent="これまでの記録："+n+"件";
}

function turn(k)
{
    page+=k;
    if(page<0){
        page=0;
    }
    show_page();
    document.querySelector(".right").scrollIntoView({ behavior:"smooth", block:"start" });
}


async function main()
{
    document.getElementById("prev").addEventListener("click",()=>turn(-1));
    document.getElementById("next").addEventListener("click",()=>turn(1));
    try{
        tweets=await load_tweets();
    }catch(e){
        //console.log(e);
        document.getElementById("list").innerHTML="";
        document.getElementById("list").appendChild(make_el("p","msg","ノートが開けませんでした。"));
        return;
    }
    show_page();
}

main();
