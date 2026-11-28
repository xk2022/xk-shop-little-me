import test from 'node:test';
import assert from 'node:assert/strict';
import {addVariant} from '../frontend/src/cart/cart.mjs';
const p={name:'針織衫',price:980},v={id:1,color:'米白',size:'S',available:true};
test('same SKU adds quantity without mutating existing rows',()=>{
  const first=addVariant([],p,v), next=addVariant(first,p,v);
  assert.equal(next[0].quantity,2);assert.equal(first[0].quantity,1);
});
test('different sizes remain distinct',()=>assert.equal(addVariant(addVariant([],p,v),p,{...v,id:2,size:'M'}).length,2));
test('sold out size cannot enter bag',()=>assert.throws(()=>addVariant([],p,{...v,available:false})));
