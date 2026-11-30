export function overlaps(a,b,c,d){
  const values=[a,b,c,d].map(value=>typeof value==='number'?value:Date.parse(value));
  if(values.some(value=>!Number.isFinite(value)))return false;
  const [startA,endA,startB,endB]=values;
  return startA<endB&&startB<endA;
}
