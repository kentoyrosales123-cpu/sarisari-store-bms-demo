protectPage(); let products=[];
async function loadProducts(){
  products = await api('/api/products');
  productTable.innerHTML = products.map(p=>`<tr><td>${p.name}</td><td>${p.category}</td><td>${money(p.buyingPrice)}</td><td>${money(p.sellingPrice)}</td><td>${p.stockQuantity}</td><td><span class="badge ${p.stockQuantity<=p.lowStockLimit?'low':'ok'}">${p.stockQuantity<=p.lowStockLimit?'LOW':'OK'}</span></td><td class="actions"><button class="btn secondary" onclick="editProduct('${p._id}')">Edit</button><button class="btn danger" onclick="deleteProduct('${p._id}')">Delete</button></td></tr>`).join('') || '<tr><td colspan="7">No products yet.</td></tr>';
}
productForm.addEventListener('submit',async e=>{e.preventDefault();try{const body={name:name.value,category:category.value,buyingPrice:Number(buyingPrice.value),sellingPrice:Number(sellingPrice.value),stockQuantity:Number(stockQuantity.value),lowStockLimit:Number(lowStockLimit.value)};const id=productId.value;if(id){await api('/api/products/'+id,{method:'PUT',body:JSON.stringify(body)});}else{await api('/api/products',{method:'POST',body:JSON.stringify(body)});}showMessage('message','Product saved successfully.',false);resetProductForm();loadProducts();}catch(err){showMessage('message',err.message);}});
function editProduct(id){const p=products.find(x=>x._id===id);productId.value=p._id;name.value=p.name;category.value=p.category;buyingPrice.value=p.buyingPrice;sellingPrice.value=p.sellingPrice;stockQuantity.value=p.stockQuantity;lowStockLimit.value=p.lowStockLimit;formTitle.textContent='Edit Product';}
async function deleteProduct(id){if(!confirm('Delete this product?'))return;await api('/api/products/'+id,{method:'DELETE'});loadProducts();}
function resetProductForm(){productForm.reset();productId.value='';formTitle.textContent='Add Product';}
loadProducts();
