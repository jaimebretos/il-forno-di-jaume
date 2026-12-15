// La carta y la función de reservas usan los mismos importes.
globalThis.IFJ_EXTRAS = (() => {
  const menu = [
    {id:'agua',name:'Agua',price:2,group:'Bebidas'},
    {id:'blanco',name:'Vino blanco',price:4,group:'Bebidas'},
    {id:'tinto',name:'Vino tinto',price:4,group:'Bebidas'},
    {id:'tiramisu',name:'Tiramisú',price:6,group:'Postres'},
    {id:'cannolo',name:'Cannolo helado',price:6,group:'Postres'}
  ];
  function line(id) {
    const product = menu.find(p=>p.id===id);
    if (!product) throw Error('Complemento no disponible.');
    return {extra:id,name:product.name,price:product.price,details:product.group};
  }
  function quote(items, percent, type) {
    let gift = type==='wine' ? ['tinto','blanco'] : type==='dessert' ? ['tiramisu','cannolo'] : [];
    let cents=0, discount=0;
    const lines=items.map(item=>{
      const covered=gift.includes(item.extra);
      if(covered) gift=[];
      const rate=covered ? 100 : type==='pizza' && item.extra ? 0 : percent;
      const amount=Math.round(item.price*100);
      cents+=amount;
      discount+=amount*rate;
      return {...item,discount_percent:rate};
    });
    return {lines,subtotal:cents/100,total:Math.round((cents*100-discount)/100)/100};
  }
  return {menu,line,quote};
})();
