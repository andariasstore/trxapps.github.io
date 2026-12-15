import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { PriceText } from '../components/common/StorePrimitives';

export function ProfilePage() {
  const { customer, logout, orders } = useAuth();
  const { openOrderDetail } = useStore();

  if (!customer) return <div className="px-5 py-12 text-center space-y-4">
    <div className="mx-auto w-16 h-16 rounded-full bg-[#E5E5EA] flex items-center justify-center text-2xl">👤</div>
    <h2 className="text-2xl font-bold text-[#1C1C1E]">Your Account</h2>
    <p className="text-sm text-[#8E8E93]">Sign in to view your profile and order history, or continue checkout as a guest.</p>
    <Link to="/login" className="block rounded-full bg-[#007AFF] text-white py-3.5 font-semibold">Sign In</Link>
    <Link to="/register" className="block rounded-full border border-[#D1D1D6] bg-white py-3.5 font-semibold text-[#1C1C1E]">Create Account</Link>
  </div>;

  return <div className="px-4 pt-4 pb-8 space-y-5">
    <div className="bg-white rounded-[24px] p-4 border border-black/[0.04] flex items-center gap-3">
      <div className="w-14 h-14 rounded-full bg-[#007AFF] text-white flex items-center justify-center text-xl font-bold">{customer.name.slice(0,1).toUpperCase()}</div>
      <div className="flex-1 min-w-0"><h2 className="font-bold text-lg truncate">{customer.name}</h2><p className="text-sm text-[#8E8E93]">{customer.phone}</p><p className="text-xs text-[#8E8E93]">{customer.email ?? 'Customer account'}</p></div>
      <button onClick={logout} className="text-sm font-semibold text-[#FF3B30]">Sign Out</button>
    </div>
    <section><h3 className="text-sm font-semibold text-[#8E8E93] mb-2">Order History ({orders.length})</h3>
      {orders.length === 0 ? <div className="bg-white rounded-[22px] p-6 text-center text-sm text-[#8E8E93]">No orders linked to this account yet.</div> :
      <div className="bg-white rounded-[22px] divide-y divide-[#E5E5EA]">{orders.map(order=><button key={order.id} onClick={()=>openOrderDetail(order.id)} className="w-full p-4 flex justify-between items-center text-left">
        <div><p className="font-semibold text-sm">{order.orderNumber ?? order.id}</p><p className="text-xs text-[#8E8E93] mt-1">{order.date} · {order.status}</p></div>
        <span className="font-bold text-sm"><PriceText amount={order.total} decimals={2}/></span>
      </button>)}</div>}
    </section>
  </div>;
}
