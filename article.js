//くわしい話のページ articles/○○.md を読む

function add_text(el, s)
{
    //**太字**だけ
    let r=s.split("**");
    for(let i=0;i<r.length;i++){
        if(r[i]==""){
            continue;
        }
        if(i%2==1){
            let b=document.createElement("strong");
            b.textContent=r[i];
            el.appendChild(b);
        }else{
            el.appendChild(document.createTextNode(r[i]));
        }
    }
}

function make_p(s, cls)
{
    let p=document.createElement("p");
    if(cls){
        p.className=cls;
    }
    add_text(p,s);
    return p;
}

//!動画 アドレス ひとこと
function make_douga(s)
{
    let r=s.trim().split(/\s+/);
    let url=r[1] || "";
    let hito=r.slice(2).join(" ");
    let m=url.match(/^https:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=))([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/);
    if(m==null){
        //console.log(url);
        return null;
    }
    let f=document.createElement("figure");
    f.className="douga";
    let v=document.createElement("iframe");
    v.src="https://www.youtube-nocookie.com/embed/"+m[1]+"?rel=0&playsinline=1";
    v.title=hito || "動画";
    v.loading="lazy";
    v.allowFullscreen=true;
    v.referrerPolicy="strict-origin-when-cross-origin";//ないと再生できないかも
    f.appendChild(v);
    if(hito!=""){
        let c=document.createElement("figcaption");
        c.textContent=hito;
        f.appendChild(c);
    }
    return f;
}//finished

//!写真 ファイル ひとこと
function make_shasin(s)
{
    let r=s.trim().split(/\s+/);
    let src=r[1] || "";
    let hito=r.slice(2).join(" ");
    if(/^photos\/[a-z0-9_-]+\.(jpg|png)$/.test(src)==false){
        return null;
    }
    let f=document.createElement("figure");
    f.className="shasin";
    let a=document.createElement("a");
    a.href=src;//押すと大きい
    let g=document.createElement("img");
    g.src=src;
    g.alt=hito;
    //g.loading="lazy";
    //↑高さがずれる
    a.appendChild(g);
    f.appendChild(a);
    if(hito!=""){
        let c=document.createElement("figcaption");
        c.textContent=hito;
        f.appendChild(c);
    }
    return f;
}

function render_md(md, box)
{
    let lines=md.replace(/\r/g,"").split("\n");
    let n=lines.length;
    let i=0;
    while(i<n){
        let s=lines[i];
        if(s.startsWith("## ")){
            let h=document.createElement("h2");
            h.className="midashi";
            add_text(h,s.slice(3));
            box.appendChild(h);
            i++;
        }else if(s.startsWith("# ")){
            let h=document.createElement("h1");
            add_text(h,s.slice(2));
            box.appendChild(h);
            document.title=s.slice(2)+"｜AIによる輪ゴムちゃん観察日記";
            i++;
        }else if(s.startsWith(">")){
            //>が続くあいだ1枚の紙
            let q=document.createElement("blockquote");
            while(i<n && lines[i].startsWith(">")){
                let t=lines[i].replace(/^>\s?/,"");
                if(t!=""){
                    q.appendChild(make_p(t));
                }
                i++;
            }
            box.appendChild(q);
        }else if(s.startsWith("!動画 ")){
            let f=make_douga(s);
            if(f!=null){
                box.appendChild(f);
            }
            i++;
        }else if(s.startsWith("!写真 ")){
            let f=make_shasin(s);
            if(f!=null){
                box.appendChild(f);
            }
            i++;
        }else if(s.trim()==""){
            i++;
        }else{
            box.appendChild(make_p(s));
            i++;
        }
    }
}//finished

async function main()
{
    let box=document.getElementById("kiji");
    let k=new URLSearchParams(location.search).get("k") || "";
    if(/^[a-z0-9_-]+$/.test(k)==false){
        box.innerHTML="";
        box.appendChild(make_p("このページは見つかりませんでした。","msg"));
        return;
    }
    try{
        let res=await fetch("articles/"+k+".md",{ cache:"no-cache" });
        if(res.ok==false){
            throw new Error("http "+res.status);
        }
        let md=await res.text();
        box.innerHTML="";
        render_md(md,box);
    }catch(e){
        //console.log(e);
        box.innerHTML="";
        box.appendChild(make_p("このページは見つかりませんでした。","msg"));
    }
}

main();
