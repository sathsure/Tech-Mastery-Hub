// Prefer a natural pause to a line ending with a dangling article.
function phrases(line){
  const result=[];
  while(line.length>56){
    const candidates=[...line.slice(0,57).matchAll(/\s/g)].map(m=>m.index+1).filter(n=>n>=25);
    if(!candidates.length)break;
    const ideal=line.length>108?48:line.length/2;
    const cost=n=>Math.abs(n-ideal) - (/[,;:]$/.test(line.slice(0,n-1))?16:0)
      + (/\b(a|an|the|to|of|for|with|and|your|this) $/i.test(line.slice(0,n))?20:0);
    const end=candidates.sort((a,b)=>cost(a)-cost(b))[0];
    result.push(line.slice(0,end));
    line=line.slice(end);
  }
  return result.concat(line);
}

// Phrase times may fall inside a code highlight. Keep the whole example
// intact when replaying the shorter phrase that gives it a name.
export function termCues(film,timing){
  if(!timing.phrases)return [];
  const result=[];
  film.beats.forEach((groups,i)=>{
    let part=0;
    for(const [j,group] of groups.entries()){
      for(const phrase of group){
        const start=timing.phrases[i][part++];
        if(!phrase.term)continue;
        const end=timing.cues[i][j+1]??timing.cues[i+1]?.[0]??timing.frames;
        result.push({term:phrase.term,start,end,scene:i,replay:timing.cues[i][j]});
      }
    }
  });
  return result;
}

// One source of timing and text for the in-page CC and the downloadable MP4.
export function* captionCues(film,{fps,cues,frames,phrases:startsByPhrase}) {
  for (const [index,scene] of film.scenes.entries()){
    const starts=startsByPhrase?.[index]??cues[index];
    const groups=film.beats[index];
    const lines=startsByPhrase?groups.flat().map(p=>p.text):groups.map(g=>g.map(p=>p.text).join(" "));
    if(lines.length!==starts.length)throw new Error("Narration is out of sync for "+film.id);
    for (const [j,line] of lines.entries()){
      const from=starts[j], to=starts[j+1]??cues[index+1]?.[0]??frames;
      const at=n=>(from+(to-from)*n/line.length)/fps;
      let offset=0;
      for(const piece of phrases(line)){
        yield {start:at(offset),end:at(offset+piece.length),text:piece.trim()};
        offset+=piece.length;
      }
    }
  }
}
