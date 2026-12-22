const orders = ['x','w','s','q','e','x'];

export function handOrder(fingers, thumb){
  if(fingers.length===2 && fingers.includes(8) && fingers.includes(20) && !thumb) return 'l';
  if(fingers.length===1 && fingers[0]===20 && thumb) return 'r';
  return fingers.length+Number(thumb);
}

// Una transición entre gestos debe detener el movimiento inmediatamente.
export function selector(){
  let previous = 'x', since = 0;
  return (count, time) => {
    const key = count==='l' || count==='r' ? count : orders[count] ?? 'x';
    if(previous !== key){
      previous = key;
      since = time;
    }
    return time - since >= 300 ? key : 'x';
  };
}
