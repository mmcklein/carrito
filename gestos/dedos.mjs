const orders = ['x','w','s','q','e','x'];

// Una transición entre gestos debe detener el movimiento inmediatamente.
export function selector(){
  let previous = 'x', since = 0;
  return (count, time) => {
    const key = orders[count] ?? 'x';
    if(previous !== key){
      previous = key;
      since = time;
    }
    return time - since >= 300 ? key : 'x';
  };
}
