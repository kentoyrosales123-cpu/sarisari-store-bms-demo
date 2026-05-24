protectPage();
async function loadProducts(){const products=await api('/api/products');productId.innerHTML='<option value="">Select product</option>'+products.map(p=>`<option value="${p._id}">${p.name} — Stock: ${p.stockQuantity} — ${money(p.sellingPrice)}</option>`).join('');}
async function loadSales(){const sales=await api('/api/sales');salesTable.innerHTML=sales.map(s=>`<tr><td>${new Date(s.soldAt).toLocaleString()}</td><td>${s.productName}</td><td>${s.quantity}</td><td>${money(s.totalAmount)}</td><td>${money(s.profit)}</td></tr>`).join('') || '<tr><td colspan="5">No sales yet.</td></tr>';}
saleForm.addEventListener('submit',async e=>{e.preventDefault();try{await api('/api/sales',{method:'POST',body:JSON.stringify({productId:productId.value,quantity:Number(quantity.value)})});showMessage('message','Sale saved successfully.',false);saleForm.reset();loadProducts();loadSales();}catch(err){showMessage('message',err.message);}});
loadProducts();loadSales();
