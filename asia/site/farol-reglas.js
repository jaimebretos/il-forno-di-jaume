const start=[[0,1],[1,0,1],[0,0,0],[2,2,1],[0,0,0,1]];
const rivers=[[[1,0],[1,1],[1,2]],[[0,2],[2,1],[1,0]],[[2,0],[2,1],[0,2]]];
const ropes=[[1,1,0],[1,1,1],[0,1,1]];
function balance(s,k){return s.reduce((sum,b,i)=>sum+(b===k?i+1:0),0)}
function flow(s){let y=1;return s.map((v,i)=>{const [from,to]=rivers[i][v];return y=y===from?to:-1})}
function count(s){const n=s[0]+s[1]+s[2];return [n+3*s[3],n]}
function solved(i,s){
  switch(i){
    case 0:return s[0]===1&&s[1]===0;
    case 1:return s.every(v=>v===0);
    case 2:return balance(s,1)===3&&balance(s,2)===3;
    case 3:return flow(s)[2]===0;
    case 4:return count(s).every(v=>v===3);
  }
  return false
}
function move(i,s,k){let z=s.slice()
  switch(i){
    case 0:if(k===0) z[0]^=1;else z[1]=k-1;break;
    case 1:return s.map((v,j)=>v^ropes[k][j]);
    case 2:case 3:z[k]=(z[k]+1)%3;break;
    case 4:if(k<4) z[k]^=1;break;
  }
  return z
}

export {start,rivers,ropes,balance,flow,count,solved,move};
