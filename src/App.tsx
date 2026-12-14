import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PRODUCTS, COLLECTIONS, type Product } from './data'
import { adminLogin, submitContact, submitOrder, type OrderResponse } from './lib/api'
import { ShoppingBag, User, Menu, X, Search, ArrowRight, Plus, Minus, Trash2, Eye, LogOut, LayoutDashboard, Package, Boxes, ShoppingCart, Users, BarChart3, Settings, Gift, Layers, MapPin, Phone, Instagram, Truck, ShieldCheck, RefreshCw, Heart, ChevronRight, Play, Pause, RotateCcw, Maximize2, Sparkles, Award, Clock } from 'lucide-react'

// Types
type CartItem = { product: Product, size: string, qty: number, color: string }
type View = 'home' | 'collections' | 'shop' | 'product' | 'cart' | 'checkout' | 'auth' | 'account' | 'orderConfirmed' | 'contact'
type AdminView = 'login' | 'overview' | 'products' | 'addProduct' | 'inventory' | 'orders' | 'orderDetail' | 'customers' | 'categories' | 'offers' | 'analytics' | 'settings'

export default function App() {
  const [view, setView] = useState<View>('home')
  const [adminView, setAdminView] = useState<AdminView>('login')
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [adminLoggedIn, setAdminLoggedIn] = useState<boolean>(() => {
    try { return Boolean(localStorage.getItem('fl_admin_token')) } catch { return false }
  })
  const [adminEmail, setAdminEmail] = useState('admin@firstlook.in')
  const [adminPassword, setAdminPassword] = useState('admin123')
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null)
  const [adminAuthLoading, setAdminAuthLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0])
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('fl_cart')
      if (saved) return JSON.parse(saved) as CartItem[]
    } catch { /* fallback to initial cart */ }
    return [
      { product: PRODUCTS[0], size: 'M', qty: 1, color: 'Obsidian Charcoal' },
      { product: PRODUCTS[1], size: 'L', qty: 1, color: 'Warm Stone' },
    ]
  })
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fl_wishlist')
      if (saved) return JSON.parse(saved) as string[]
    } catch { /* fallback to initial wishlist */ }
    return ['3', '4']
  })
  const [mobileMenu, setMobileMenu] = useState(false)
  const [shopCategory, setShopCategory] = useState<string>('All')
  const [shopSort, setShopSort] = useState('Featured')
  const [searchQ, setSearchQ] = useState('')
  const [priceRange, setPriceRange] = useState<[number, number]>([500, 4500])
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<string>('')
  const [selectedSize, setSelectedSize] = useState('M')
  const [qty, setQty] = useState(1)
  const [coupon, setCoupon] = useState('FIRST10')
  const [couponApplied, setCouponApplied] = useState(true)
  const [showAddedToast, setShowAddedToast] = useState(false)
  const [heroScrollY, setHeroScrollY] = useState(0)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [orderStatusFilter, setOrderStatusFilter] = useState('All')
  const [authTab, setAuthTab] = useState<'signin'|'signup'>('signin')
  const [checkoutForm, setCheckoutForm] = useState({
    fullName: 'Arjun Karthik',
    phone: '+91 98421 00412',
    email: 'arjun@email.com',
    address: '14, Main Bazaar Road',
    city: 'Sendurai',
    pinCode: '621714',
  })
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD' | 'ONLINE'>('UPI')
  const [orderSubmitting, setOrderSubmitting] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)
  const [confirmedOrder, setConfirmedOrder] = useState<OrderResponse | null>(null)
  const [contactForm, setContactForm] = useState({ name: '', phone: '', message: '' })
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [contactFeedback, setContactFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    try { localStorage.setItem('fl_cart', JSON.stringify(cart)) } catch { /* ignore storage quota */ }
  }, [cart])

  useEffect(() => {
    try { localStorage.setItem('fl_wishlist', JSON.stringify(wishlist)) } catch { /* ignore storage quota */ }
  }, [wishlist])

  // scroll listener for hero parallax
  useEffect(() => {
    const onScroll = () => setHeroScrollY(window.scrollY)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const cartCount = cart.reduce((a,b)=>a+b.qty,0)
  const subtotal = cart.reduce((a,b)=>a + b.product.price*b.qty,0)
  const discount = couponApplied ? Math.round(subtotal*0.1) : 0
  const delivery = 99
  const total = subtotal - discount + delivery

  const addToCart = (p: Product, size = selectedSize) => {
    setCart(prev => {
      const idx = prev.findIndex(c=>c.product.id===p.id && c.size===size)
      if(idx>=0){ const n=[...prev]; n[idx]={...n[idx], qty: n[idx].qty + qty}; return n}
      return [...prev, {product:p, size, qty, color:p.color}]
    })
    setShowAddedToast(true); setTimeout(()=>setShowAddedToast(false),2000)
  }
  const updateCartQty = (idx:number, delta:number) => {
    setCart(prev => prev.map((c,i)=> i===idx ? {...c, qty: Math.max(1, c.qty+delta)}:c))
  }
  const removeCart = (idx:number) => setCart(prev=>prev.filter((_,i)=>i!==idx))

  const filteredProducts = PRODUCTS.filter(p=>{
    if(shopCategory!=='All' && p.category!==shopCategory) return false
    if(searchQ && !p.name.toLowerCase().includes(searchQ.toLowerCase())) return false
    if(p.price < priceRange[0] || p.price > priceRange[1]) return false
    if(selectedSizeFilter && !p.sizes.includes(selectedSizeFilter)) return false
    return true
  }).sort((a,b)=>{
    if(shopSort==='Price: Low to High') return a.price-b.price
    if(shopSort==='Price: High to Low') return b.price-a.price
    if(shopSort==='Newest First') return parseInt(b.id)-parseInt(a.id)
    return 0
  })

  const handleAdminSignIn = async () => {
    setAdminAuthError(null)
    setAdminAuthLoading(true)
    try {
      const res = await adminLogin(adminEmail, adminPassword)
      try { localStorage.setItem('fl_admin_token', res.token) } catch { /* ignore storage */ }
      setAdminLoggedIn(true)
      setAdminView('overview')
    } catch (err) {
      setAdminAuthError(err instanceof Error ? err.message : 'Sign in failed')
    } finally {
      setAdminAuthLoading(false)
    }
  }

  const handlePlaceOrder = async () => {
    setOrderError(null)
    setOrderSubmitting(true)
    try {
      const order = await submitOrder({
        customerName: checkoutForm.fullName,
        phone: checkoutForm.phone,
        email: checkoutForm.email,
        address: checkoutForm.address,
        city: checkoutForm.city,
        pinCode: checkoutForm.pinCode,
        paymentMethod,
        items: cart.map(c => ({
          productId: c.product.id,
          name: c.product.name,
          size: c.size,
          qty: c.qty,
          price: c.product.price,
        })),
        subtotal,
        discount,
        delivery,
        total,
        coupon: couponApplied ? coupon : undefined,
      })
      setConfirmedOrder(order)
      setView('orderConfirmed')
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'Failed to place order')
    } finally {
      setOrderSubmitting(false)
    }
  }

  const handleContactSubmit = async () => {
    setContactFeedback(null)
    setContactSubmitting(true)
    try {
      const res = await submitContact(contactForm)
      setContactFeedback({ ok: true, text: res.message })
      setContactForm({ name: '', phone: '', message: '' })
    } catch (err) {
      setContactFeedback({ ok: false, text: err instanceof Error ? err.message : 'Failed to send inquiry' })
    } finally {
      setContactSubmitting(false)
    }
  }

  // If admin mode, render admin shell
  if(isAdminMode){
    return (
      <div className="min-h-screen bg-[#080808] text-white selection:bg-[#C6A66B]/30">
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600;700&display=swap'); *{font-family:'Inter',sans-serif} .bebas{font-family:'Bebas Neue',sans-serif}`}</style>
        {!adminLoggedIn ? (
          // Admin Login
          <div className="min-h-screen flex">
            <div className="flex-1 bg-[#080808] flex flex-col justify-center px-8 md:px-16 lg:px-24 relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage:'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize:'24px 24px'}} />
              <div className="max-w-[420px] w-full mx-auto relative z-10">
                <div className="mb-10">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-[#C6A66B] flex items-center justify-center text-black font-bold text-sm">FL</div>
                    <span className="bebas text-xl tracking-[0.15em]">FIRST LOOK</span>
                    <span className="text-[10px] tracking-[0.2em] text-[#A1A1A1] border border-[#292929] px-2 py-1 ml-2">Protected Route · /admin</span>
                  </div>
                  <h1 className="bebas text-[42px] leading-none tracking-wide mt-6">ADMIN PORTAL</h1>
                  <p className="text-[#A1A1A1] text-sm mt-2">Sign in to manage inventory, orders, and store analytics.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] tracking-[0.15em] text-[#A1A1A1] uppercase">Admin Email</label>
                    <input value={adminEmail} onChange={e=>setAdminEmail(e.target.value)} className="w-full mt-1 bg-[#141414] border border-[#292929] px-4 py-3 text-sm outline-none focus:border-[#C6A66B] transition-colors" />
                  </div>
                  <div>
                    <label className="text-[11px] tracking-[0.15em] text-[#A1A1A1] uppercase">Password</label>
                    <div className="relative mt-1">
                      <input type="password" value={adminPassword} onChange={e=>setAdminPassword(e.target.value)} className="w-full bg-[#141414] border border-[#292929] px-4 py-3 text-sm outline-none focus:border-[#C6A66B] pr-10" />
                      <Eye className="absolute right-3 top-3.5 w-4 h-4 text-[#A1A1A1]" />
                    </div>
                    <div className="flex justify-between mt-2">
                      <span className="text-[11px] text-[#C6A66B] cursor-pointer">JWT / Session Auth Ready</span>
                      <span className="text-[11px] text-[#A1A1A1] cursor-pointer">Forgot Password?</span>
                    </div>
                  </div>
                  {adminAuthError && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-3 py-2">{adminAuthError}</div>}
                  <button onClick={handleAdminSignIn} disabled={adminAuthLoading} className="w-full bg-[#C6A66B] text-black py-3.5 text-sm font-semibold tracking-wide hover:bg-[#E4C284] transition-colors mt-2 disabled:opacity-50">{adminAuthLoading ? 'Signing In...' : 'Sign In to Dashboard'}</button>
                  <button onClick={()=>setIsAdminMode(false)} className="w-full border border-[#292929] py-3 text-sm text-[#A1A1A1] hover:text-white hover:border-white/20 transition-colors">← Back to Store</button>
                </div>
              </div>
            </div>
            <div className="hidden lg:flex flex-1 bg-[#0F0F0F] relative overflow-hidden items-center justify-center p-12">
              <div className="absolute inset-0 opacity-20" style={{backgroundImage:'linear-gradient(#C6A66B 1px, transparent 1px), linear-gradient(90deg, #C6A66B 1px, transparent 1px)', backgroundSize:'40px 40px'}} />
              <div className="relative z-10 max-w-[420px] bg-[#1C1C1C] border border-[#292929] p-8">
                <div className="text-[11px] tracking-[0.2em] text-[#C6A66B] mb-4">LIVE STORE PREVIEW</div>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-[#141414] p-4 border border-[#292929]">
                    <div className="text-2xl font-bold">₹4,82,900</div><div className="text-[11px] text-[#A1A1A1]">Total Revenue</div><div className="text-[11px] text-emerald-400 mt-1">+14.2% MoM</div>
                  </div>
                  <div className="bg-[#141414] p-4 border border-[#292929]">
                    <div className="text-2xl font-bold">312</div><div className="text-[11px] text-[#A1A1A1]">Total Orders</div><div className="text-[11px] text-amber-400 mt-1">14 Pending</div>
                  </div>
                </div>
                <div className="h-20 flex items-end gap-1">
                  {[30,45,35,60,50,70,55].map((h,i)=><div key={i} className="flex-1 bg-[#C6A66B] opacity-80" style={{height:h+'%'}} />)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-screen">
            {/* Admin Sidebar — editorial, restrained */}
            <aside className="w-[240px] bg-[#0A0A0A] border-r border-white/[0.06] hidden md:flex flex-col sticky top-0 h-screen">
              <div className="p-6 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white text-black flex items-center justify-center font-bold text-[11px] tracking-[0.12em]">FL</div>
                  <div className="leading-none">
                    <div className="bebas text-[16px] tracking-[0.14em] leading-none">FIRST LOOK</div>
                    <div className="text-[9px] tracking-[0.16em] text-white/40">ADMIN CONSOLE</div>
                  </div>
                </div>
              </div>
              <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                {[
                  {k:'overview' as AdminView, l:'Overview', i:LayoutDashboard},
                  {k:'products' as AdminView, l:'Products', i:Package},
                  {k:'inventory' as AdminView, l:'Inventory', i:Boxes},
                  {k:'orders' as AdminView, l:'Orders', i:ShoppingCart},
                  {k:'customers' as AdminView, l:'Customers', i:Users},
                  {k:'categories' as AdminView, l:'Categories', i:Layers},
                  {k:'offers' as AdminView, l:'Offers', i:Gift},
                  {k:'analytics' as AdminView, l:'Analytics', i:BarChart3},
                  {k:'settings' as AdminView, l:'Settings', i:Settings},
                ].map(it=>{
                  const Icon=it.i; const active=adminView===it.k
                  return <button key={it.k} onClick={()=>setAdminView(it.k)} className={`w-full flex items-center gap-3 px-3 py-2.5 text-[13px] transition-colors ${active?'bg-white text-black font-medium':'text-white/50 hover:text-white hover:bg-white/[0.04]'}`}><Icon className="w-4 h-4"/>{it.l}</button>
                })}
              </nav>
              <div className="p-3 border-t border-white/[0.06] space-y-1">
                <button onClick={()=>{setIsAdminMode(false); setView('home')}} className="w-full flex items-center gap-2 text-[12px] text-white/40 hover:text-white px-3 py-2 transition-colors"><Eye className="w-4 h-4"/> View Store</button>
                <button onClick={()=>{ try { localStorage.removeItem('fl_admin_token') } catch { /* ignore */ } setAdminLoggedIn(false); setAdminView('login')}} className="w-full flex items-center gap-2 text-[12px] text-white/40 hover:text-white px-3 py-2 transition-colors"><LogOut className="w-4 h-4"/> Sign Out</button>
              </div>
            </aside>

            {/* Admin Main — editorial */}
            <div className="flex-1 bg-[#080808] min-w-0">
              {/* top bar */}
              <div className="h-[56px] bg-[#0A0A0A] border-b border-white/[0.06] flex items-center justify-between px-4 md:px-8 sticky top-0 z-20">
                <div className="flex items-center gap-3">
                  <button className="md:hidden" onClick={()=>setMobileMenu(!mobileMenu)}><Menu className="w-5 h-5"/></button>
                  <span className="text-[13px] tracking-[0.06em] font-medium capitalize">{adminView}</span>
                  <span className="hidden md:inline text-[11px] tracking-[0.08em] text-white/30 border-l border-white/10 pl-3 ml-2">FIRST LOOK — SENDURAI</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button onClick={()=>{setIsAdminMode(false); setView('shop')}} className="hidden md:flex items-center gap-2 bg-white/[0.06] border border-white/10 px-3.5 py-2 text-[11px] tracking-[0.06em] hover:bg-white hover:text-black transition-colors"><Eye className="w-3.5 h-3.5"/> LIVE STORE</button>
                  <button onClick={()=>setAdminView('addProduct')} className="bg-white text-black px-4 py-2 text-[11px] tracking-[0.06em] font-medium hover:bg-[#E4C284] transition-colors flex items-center gap-1.5"><Plus className="w-3.5 h-3.5"/> ADD PRODUCT</button>
                </div>
              </div>

              {/* Mobile admin nav */}
              {mobileMenu && (
                <div className="md:hidden bg-[#0F0F0F] border-b border-[#1C1C1C] p-3 grid grid-cols-2 gap-2">
                  {(['overview','products','inventory','orders','customers','categories','offers','analytics','settings'] as AdminView[]).map(k=>(
                    <button key={k} onClick={()=>{setAdminView(k); setMobileMenu(false)}} className={`px-3 py-2 text-xs capitalize border ${adminView===k?'bg-[#C6A66B] text-black border-[#C6A66B]':'bg-[#1C1C1C] border-[#292929] text-[#A1A1A1]'}`}>{k}</button>
                  ))}
                </div>
              )}

              <div className="p-4 md:p-6">
                {adminView==='overview' && <AdminOverview />}
                {adminView==='products' && <AdminProducts onEdit={(p)=>{setEditingProduct(p); setAdminView('addProduct')}} />}
                {adminView==='addProduct' && <AdminAddProduct editing={editingProduct} onBack={()=>setAdminView('products')} onSave={()=>setAdminView('products')} />}
                {adminView==='inventory' && <AdminInventory />}
                {adminView==='orders' && <AdminOrders onDetail={()=>setAdminView('orderDetail')} filter={orderStatusFilter} setFilter={setOrderStatusFilter} />}
                {adminView==='orderDetail' && <AdminOrderDetail onBack={()=>setAdminView('orders')} />}
                {adminView==='customers' && <AdminCustomers />}
                {adminView==='categories' && <AdminCategories />}
                {adminView==='offers' && <AdminOffers />}
                {adminView==='analytics' && <AdminAnalytics />}
                {adminView==='settings' && <AdminSettings />}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // CUSTOMER MODE
  return (
    <div className="min-h-screen bg-[#080808] text-white selection:bg-[#C6A66B]/30">
      {/* Top bar — editorial, minimal */}
      <div className="bg-[#E4C284] text-black text-center py-[7px] text-[10.5px] tracking-[0.18em] font-medium">
        COMPLIMENTARY SHIPPING ABOVE ₹3,500 — CASH ON DELIVERY AVAILABLE — SENDURAI ATELIER
      </div>

      {/* Header — premium editorial */}
      <header className="sticky top-0 z-40 bg-[#080808]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-[64px] flex items-center justify-between">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={()=>setView('home')}>
              <div className="w-[36px] h-[36px] bg-white text-black flex items-center justify-center font-bold text-[11px] tracking-[0.14em] group-hover:bg-[#E4C284] transition-colors">FL</div>
              <div className="hidden sm:block leading-none">
                <div className="bebas text-[22px] tracking-[0.16em] leading-none">FIRST LOOK</div>
                <div className="text-[9px] tracking-[0.22em] text-[#A1A1A1] -mt-1">MENSWEAR · SENDURAI</div>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-7 text-[12.5px] tracking-[0.04em]">
              {[
                {l:'Home',v:'home' as View},{l:'Collections',v:'collections' as View},{l:'Shop All',v:'shop' as View},{l:'Contact',v:'contact' as View},
              ].map(it=>(
                <button key={it.v} onClick={()=>setView(it.v)} className={`relative py-1 transition-colors ${view===it.v?'text-white':'text-[#A1A1A1] hover:text-white'}`}>
                  {it.l}
                  {view===it.v && <motion.div layoutId="navActive" className="absolute -bottom-1 left-0 right-0 h-[1px] bg-white" />}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={()=>setView('auth')} className="w-9 h-9 bg-white/[0.06] border border-white/[0.08] flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all group"><User className="w-[15px] h-[15px] text-[#A1A1A1] group-hover:text-black" /></button>
            <button onClick={()=>setView('cart')} className="relative w-9 h-9 bg-white/[0.06] border border-white/[0.08] flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all group">
              <ShoppingBag className="w-[15px] h-[15px] text-[#A1A1A1] group-hover:text-black" />
              <AnimatePresence>
              {cartCount>0 && <motion.span initial={{scale:0}} animate={{scale:1}} className="absolute -top-1.5 -right-1.5 bg-[#C6A66B] text-black text-[10px] min-w-[18px] h-[18px] px-1 flex items-center justify-center font-bold leading-none">{cartCount}</motion.span>}
              </AnimatePresence>
            </button>
            <button onClick={()=>setIsAdminMode(true)} className="hidden md:flex items-center gap-1.5 bg-white text-black px-3.5 py-2 text-[11px] tracking-[0.08em] font-medium hover:bg-[#E4C284] transition-colors">ADMIN</button>
            <button className="md:hidden w-9 h-9 flex items-center justify-center" onClick={()=>setMobileMenu(!mobileMenu)}>{mobileMenu?<X className="w-5 h-5"/>:<Menu className="w-5 h-5"/>}</button>
          </div>
        </div>
        <AnimatePresence>
        {mobileMenu && (
          <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} exit={{opacity:0, height:0}} className="md:hidden bg-[#0F0F0F] border-t border-white/[0.06] overflow-hidden">
            <div className="px-4 py-5 space-y-1">
              {[
                {l:'Home',v:'home' as const},{l:'Collections',v:'collections' as const},{l:'Shop All',v:'shop' as const},{l:'Contact',v:'contact' as const},{l:'My Account',v:'account' as const},{l:'Admin Dashboard',v:'admin' as const},
              ].map(it=>(
                <button key={it.l} onClick={()=>{ if(it.v==='admin'){setIsAdminMode(true)} else setView(it.v); setMobileMenu(false)}} className="flex justify-between items-center w-full text-left py-3 text-[13px] text-[#A1A1A1] hover:text-white border-b border-white/[0.06] last:border-0">{it.l} <ChevronRight className="w-4 h-4 opacity-40"/></button>
              ))}
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </header>

      {/* Toast — editorial */}
      <AnimatePresence>
      {showAddedToast && (
        <motion.div initial={{opacity:0, y:12}} animate={{opacity:1, y:0}} exit={{opacity:0, y:8}} className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#141414] border border-white/10 px-5 py-3.5 text-[13px] flex items-center gap-3 z-50 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
          <div className="w-7 h-7 bg-white text-black flex items-center justify-center"><ShoppingBag className="w-3.5 h-3.5"/></div>
          <span className="text-white">Added to bag</span><span className="text-[#A1A1A1]">— {selectedProduct.name}</span>
        </motion.div>
      )}
      </AnimatePresence>

      {/* MAIN VIEWS */}
      {view==='home' && (
        <>
          {/* 3D Studio Hero — campaign */}
          <section className="relative overflow-hidden bg-[#080808]">
            <StudioHeroCanvas scrollY={heroScrollY} onShop={()=>setView('shop')} onCollections={()=>setView('collections')} />
            {/* Trust bar — editorial, no heavy borders */}
            <div className="border-y border-white/[0.06] bg-[#0A0A0A]">
              <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-3.5 flex flex-wrap gap-6 md:gap-8 justify-between text-[11px] tracking-[0.14em] text-[#A1A1A1]">
                <span className="flex items-center gap-2.5"><Truck className="w-3.5 h-3.5 text-white/60"/> COMPLIMENTARY SHIPPING OVER ₹3,500</span>
                <span className="flex items-center gap-2.5"><RefreshCw className="w-3.5 h-3.5 text-white/60"/> 7-DAY EXCHANGE</span>
                <span className="flex items-center gap-2.5"><ShieldCheck className="w-3.5 h-3.5 text-white/60"/> SECURE CHECKOUT</span>
                <span className="flex items-center gap-2.5"><Award className="w-3.5 h-3.5 text-white/60"/> ATELIER SINCE 2018 — SENDURAI</span>
              </div>
            </div>
          </section>

          {/* Featured Collections — editorial campaign */}
          <section className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 md:py-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="text-[11px] tracking-[0.2em] text-white/50">CURATED CAPSULES — AUTUMN/WINTER 2026</div>
                <h2 className="bebas text-[42px] md:text-[64px] leading-[0.85] tracking-[0.02em] mt-2">COLLECTIONS</h2>
                <p className="text-[13px] text-[#A1A1A1] mt-3 max-w-[520px] leading-relaxed">Four menswear pillars — cut for presence, built for daily wear. Each capsule is a complete wardrobe system.</p>
              </div>
              <button onClick={()=>setView('collections')} className="hidden md:flex items-center gap-2 text-[12px] tracking-[0.08em] bg-white text-black px-6 py-3 hover:bg-[#E4C284] transition-colors">VIEW ALL CAPSULES <ArrowRight className="w-4 h-4"/></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {COLLECTIONS.map((c,i)=>(
                <motion.div key={c.id} initial={{opacity:0, y:12}} whileInView={{opacity:1, y:0}} viewport={{once:true}} transition={{delay:i*0.06}} onClick={()=>setView('shop')} className="group relative bg-[#0F0F0F] overflow-hidden cursor-pointer">
                  <div className="aspect-[4/5.2] overflow-hidden">
                    <img src={c.image} alt={c.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[900ms] ease-out" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent opacity-90" />
                    <div className="absolute inset-0 bg-[#080808]/0 group-hover:bg-[#080808]/10 transition-colors" />
                  </div>
                  <div className="absolute bottom-0 p-6 w-full">
                    <div className="text-[10px] tracking-[0.16em] text-white/60">{c.accent} — {c.pieces} PIECES</div>
                    <div className="bebas text-[26px] tracking-[0.02em] leading-none mt-1.5">{c.title}</div>
                    <div className="text-[12.5px] text-white/60 mt-2 leading-relaxed line-clamp-2">{c.desc}</div>
                    <div className="mt-4 inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-white border border-white/20 px-3 py-2 group-hover:bg-white group-hover:text-black group-hover:border-white transition-all">EXPLORE <ArrowRight className="w-3 h-3"/></div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* 3D Showcase — editorial */}
          <section className="bg-[#0A0A0A] border-y border-white/[0.06] py-12 md:py-14">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8">
              <div className="flex items-baseline justify-between mb-8 gap-4">
                <h3 className="bebas text-[30px] md:text-[36px] leading-none tracking-[0.02em]">INTERACTIVE 3D SHOWCASE</h3>
                <span className="hidden md:block text-[11px] tracking-[0.16em] text-white/40">DRAG TO ROTATE — SCROLL TO ZOOM</span>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {PRODUCTS.slice(0,3).map(p=>(
                  <motion.div key={p.id} whileHover={{y:-4}} onClick={()=>{setSelectedProduct(p); setView('product')}} className="bg-[#141414] p-3 cursor-pointer group border border-transparent hover:border-white/10 transition-all">
                    <div className="aspect-[4/4.2] bg-[#080808] relative overflow-hidden">
                      <img src={p.image} className="w-full h-full object-cover opacity-[0.95] group-hover:scale-[1.03] transition-transform duration-700" />
                      <div className="absolute top-3 left-3 bg-white text-black text-[10px] tracking-[0.08em] px-2.5 py-1 font-medium">3D VIEW</div>
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                      <div className="absolute bottom-3 right-3 w-8 h-8 bg-white text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Eye className="w-4 h-4"/></div>
                    </div>
                    <div className="pt-3.5 pb-1 flex justify-between items-start gap-3">
                      <div><div className="text-[13px] font-medium leading-tight">{p.name}</div><div className="text-[11px] tracking-[0.06em] text-[#A1A1A1] mt-1">{p.category.toUpperCase()}</div></div>
                      <div className="text-[13px] font-semibold">₹{p.price.toLocaleString()}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* New arrivals — editorial */}
          <section className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 md:py-16">
            <div className="flex items-baseline justify-between mb-8">
              <h3 className="bebas text-[30px] md:text-[36px] leading-none tracking-[0.02em]">NEW ARRIVALS</h3>
              <button onClick={()=>setView('shop')} className="text-[11px] tracking-[0.12em] bg-white text-black px-5 py-2.5 hover:bg-[#E4C284] transition-colors">SHOP ALL</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {PRODUCTS.slice(0,4).map(p=>(
                <div key={p.id} className="group cursor-pointer" onClick={()=>{setSelectedProduct(p); setView('product')}}>
                  <div className="aspect-[3/4.2] bg-[#0F0F0F] overflow-hidden relative">
                    <img src={p.image} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" />
                    {p.flags.includes('New Arrival') && <span className="absolute top-3 left-3 bg-white text-black text-[10px] tracking-[0.06em] px-2.5 py-1 font-medium">NEW</span>}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="pt-3">
                    <div className="text-[13px] leading-tight font-medium">{p.name}</div>
                    <div className="text-[11px] tracking-[0.06em] text-[#A1A1A1] mt-1">{p.category.toUpperCase()}</div>
                    <div className="text-[13px] font-semibold mt-2">₹{p.price.toLocaleString()} {p.originalPrice && <span className="text-[11px] text-[#A1A1A1] line-through ml-1.5 font-normal">₹{p.originalPrice.toLocaleString()}</span>}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {view==='collections' && (
        <section className="max-w-[1400px] mx-auto px-4 md:px-6 py-8">
          <div className="text-[11px] tracking-[0.2em] text-[#C6A66B]">CURATED CAPSULES · 2026 COLLECTIONS</div>
          <h1 className="bebas text-[42px] md:text-[56px] leading-none tracking-wide mt-2">COLLECTIONS</h1>
          <p className="text-[#A1A1A1] text-sm max-w-[640px] mt-3">Four signature menswear pillars engineered for 3D depth, structured silhouettes, and everyday presence.</p>
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            {COLLECTIONS.map(c=>(
              <div key={c.id} onClick={()=>{setShopCategory(c.title==='T-SHIRTS'?'T-Shirts': c.title==='JEANS & TROUSERS'?'Jeans & Trousers': c.title.charAt(0)+c.title.slice(1).toLowerCase()); setView('shop')}} className="group relative bg-[#141414] border border-[#1C1C1C] overflow-hidden cursor-pointer">
                <div className="aspect-[16/10] overflow-hidden">
                  <img src={c.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                </div>
                <div className="absolute bottom-0 p-6 md:p-8 w-full">
                  <div className="text-[11px] tracking-[0.15em] text-[#C6A66B]">{c.accent} · {c.pieces} PIECES</div>
                  <div className="bebas text-[32px] leading-none mt-1">{c.title}</div>
                  <div className="text-sm text-[#D1D1D1] mt-2 max-w-[420px]">{c.desc}</div>
                  <div className="mt-4 inline-flex items-center gap-2 bg-white text-black px-4 py-2 text-xs font-semibold">Explore Capsule <ArrowRight className="w-4 h-4"/></div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {view==='shop' && (
        <section className="max-w-[1440px] mx-auto px-4 md:px-8 py-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.06] pb-6">
            <div>
              <div className="text-[11px] tracking-[0.18em] text-white/40">CATALOGUE — ALL MENSWEAR</div>
              <h1 className="bebas text-[40px] md:text-[48px] leading-none tracking-[0.02em] mt-2">PRODUCT LISTING</h1>
              <div className="text-[12.5px] text-[#A1A1A1] mt-2">{filteredProducts.length} pieces — {shopCategory}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40"/>
                <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="Search products" className="bg-[#141414] border border-white/10 pl-9 pr-3 py-2.5 text-[13px] w-[200px] outline-none focus:border-white/20 placeholder:text-white/30" />
              </div>
              <select value={shopSort} onChange={e=>setShopSort(e.target.value)} className="bg-[#141414] border border-white/10 px-3 py-2.5 text-[13px] outline-none text-white/80">
                <option>Sort: Featured</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Newest First</option>
              </select>
            </div>
          </div>

          <div className="flex gap-6 mt-6">
            {/* Filters — editorial, restrained */}
            <aside className="hidden lg:block w-[260px] shrink-0">
              <div className="bg-[#0F0F0F] border border-white/[0.06] p-5 sticky top-[80px]">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-[12px] tracking-[0.1em] font-medium flex items-center gap-2">FILTERS</span>
                  <button onClick={()=>{setShopCategory('All'); setSelectedSizeFilter(''); setPriceRange([500,4500]); setSearchQ('')}} className="text-[11px] tracking-[0.06em] text-white/50 hover:text-white border border-white/10 px-2.5 py-1">RESET</button>
                </div>
                <div className="space-y-6">
                  <div>
                    <div className="text-[11px] tracking-[0.12em] text-white/60 mb-3">CATEGORY</div>
                    <div className="space-y-2">
                      {['All','Casual Wear','Shirts','T-Shirts','Jeans & Trousers'].map(cat=>(
                        <label key={cat} className="flex items-center gap-2.5 text-[13px] text-[#A1A1A1] cursor-pointer hover:text-white group">
                          <input type="radio" name="cat" checked={shopCategory===cat} onChange={()=>setShopCategory(cat)} className="accent-white w-3 h-3" /> <span className="group-hover:text-white transition-colors">{cat}</span> {cat!=='All' && <span className="ml-auto text-[11px] text-white/30">({PRODUCTS.filter(p=>p.category===cat).length})</span>}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="pt-5 border-t border-white/[0.06]">
                    <div className="text-[11px] tracking-[0.12em] text-white/60 mb-3">SIZE</div>
                    <div className="flex gap-1.5">
                      {['S','M','L','XL'].map(s=>(
                        <button key={s} onClick={()=>setSelectedSizeFilter(selectedSizeFilter===s?'':s)} className={`flex-1 h-9 border text-xs font-medium transition-colors ${selectedSizeFilter===s?'bg-white text-black border-white':'bg-[#141414] border-white/10 text-[#A1A1A1] hover:border-white/20 hover:text-white'}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-5 border-t border-white/[0.06]">
                    <div className="text-[11px] tracking-[0.12em] text-white/60 mb-3">PRICE RANGE</div>
                    <div className="text-[12px] text-[#A1A1A1] mb-2.5">₹{priceRange[0].toLocaleString()} — ₹{priceRange[1].toLocaleString()}</div>
                    <input type="range" min={500} max={4500} value={priceRange[1]} onChange={e=>setPriceRange([priceRange[0], parseInt(e.target.value)])} className="w-full accent-white" />
                  </div>
                  <div className="pt-5 border-t border-white/[0.06]">
                    <div className="text-[11px] tracking-[0.12em] text-white/60 mb-3">COLOUR</div>
                    <div className="flex gap-2">
                      {['#0a0a0a','#8B7355','#1a1a2e','#C6A66B','#E5E5E5'].map(c=>(
                        <div key={c} className="w-7 h-7 rounded-full border border-white/10 cursor-pointer hover:border-white/30 transition-colors" style={{background:c}} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Products grid */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-4 lg:hidden overflow-x-auto">
                {['All','Casual Wear','Shirts','T-Shirts','Jeans & Trousers'].map(cat=>(
                  <button key={cat} onClick={()=>setShopCategory(cat)} className={`whitespace-nowrap px-3 py-1.5 text-xs border ${shopCategory===cat?'bg-white text-black border-white':'bg-[#141414] border-[#292929] text-[#A1A1A1]'}`}>{cat}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                {filteredProducts.map(p=>(
                  <motion.div key={p.id} initial={{opacity:0}} animate={{opacity:1}} className="bg-[#0F0F0F] group">
                    <div className="aspect-[4/5] relative overflow-hidden cursor-pointer bg-[#141414]" onClick={()=>{setSelectedProduct(p); setView('product')}}>
                      <img src={p.image} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" />
                      {p.flags.includes('New Arrival') && <span className="absolute top-3 left-3 bg-white text-black text-[10px] tracking-[0.06em] px-2.5 py-1 font-medium">NEW</span>}
                      {p.flags.includes('Trending') && <span className="absolute top-3 left-3 bg-white text-black text-[10px] tracking-[0.06em] px-2.5 py-1 font-medium">TRENDING</span>}
                      <div className="absolute bottom-3 right-3">
                        <button onClick={(e)=>{e.stopPropagation(); setSelectedProduct(p); setView('product')}} className="bg-white text-black px-2.5 py-1.5 text-[11px] tracking-[0.04em] flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"><Eye className="w-3 h-3"/> 3D</button>
                      </div>
                    </div>
                    <div className="p-3.5">
                      <div className="text-[13px] leading-tight font-medium line-clamp-1">{p.name}</div>
                      <div className="text-[11px] tracking-[0.06em] text-[#A1A1A1] mt-1">{p.category.toUpperCase()} — {p.color}</div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="text-[13px] font-semibold">₹{p.price.toLocaleString()}</div>
                        <button onClick={()=>addToCart(p)} className="bg-white text-black px-3.5 py-1.5 text-[11px] tracking-[0.06em] font-medium hover:bg-[#E4C284] transition-colors">ADD</button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {view==='product' && (
        <section className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
          <div className="text-xs text-[#A1A1A1] mb-4">Shop All / {selectedProduct.category} / <span className="text-white">{selectedProduct.name}</span></div>
          <div className="grid lg:grid-cols-2 gap-6">
            {/* 3D Viewer */}
            <Product3DViewer product={selectedProduct} />
            {/* Details */}
            <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-6">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="bg-[#C6A66B] text-black px-2 py-1 font-bold">New Arrival · SKU {selectedProduct.sku}</span>
                <span className={`px-2 py-1 border text-[11px] ${selectedProduct.stock>0?'bg-emerald-500/10 border-emerald-500/20 text-emerald-400':'bg-red-500/10 border-red-500/20 text-red-400'}`}>{selectedProduct.stock>0?`In Stock (${selectedProduct.stock} Left)`:'Out of Stock'}</span>
              </div>
              <h1 className="bebas text-[30px] leading-none tracking-wide mt-3">{selectedProduct.name.toUpperCase()}</h1>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-[22px] font-bold">₹{selectedProduct.price.toLocaleString()}</span>
                {selectedProduct.originalPrice && <span className="text-sm text-[#A1A1A1] line-through">₹{selectedProduct.originalPrice.toLocaleString()}</span>}
                <span className="text-xs bg-[#C6A66B]/20 text-[#C6A66B] px-2 py-1">17% OFF</span>
              </div>
              <p className="text-sm text-[#A1A1A1] leading-relaxed mt-3">{selectedProduct.description}</p>
              <div className="mt-5">
                <div className="text-xs tracking-[0.15em] text-[#A1A1A1]">Colour: <span className="text-white">{selectedProduct.color}</span></div>
                <div className="flex gap-2 mt-2">
                  <div className="w-8 h-8 rounded-full bg-[#2a2a2a] border-2 border-white" />
                  <div className="w-8 h-8 rounded-full bg-[#8B7355] border border-[#292929]" />
                  <div className="w-8 h-8 rounded-full bg-[#1a1a2e] border border-[#292929]" />
                </div>
              </div>
              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-[0.15em] text-[#A1A1A1]">Select Size</span>
                  <span className="text-xs text-[#C6A66B] cursor-pointer">Size Guide</span>
                </div>
                <div className="flex gap-2 mt-2">
                  {selectedProduct.sizes.map(s=>(
                    <button key={s} onClick={()=>setSelectedSize(s)} className={`w-12 h-10 border text-sm font-medium ${selectedSize===s?'bg-white text-black border-white':'bg-[#141414] border-[#292929] text-white hover:border-white/30'}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <div className="text-xs tracking-[0.15em] text-[#A1A1A1] mb-2">Quantity</div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-[#292929] bg-[#141414]">
                    <button onClick={()=>setQty(Math.max(1,qty-1))} className="w-10 h-10 flex items-center justify-center hover:bg-[#1C1C1C]"><Minus className="w-4 h-4"/></button>
                    <span className="w-10 text-center text-sm">{qty}</span>
                    <button onClick={()=>setQty(qty+1)} className="w-10 h-10 flex items-center justify-center hover:bg-[#1C1C1C]"><Plus className="w-4 h-4"/></button>
                  </div>
                  <span className="text-xs text-[#A1A1A1]">{selectedProduct.stock} units available</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-6">
                <button onClick={()=>addToCart(selectedProduct)} className="bg-white text-black py-3.5 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#EAEAEA] transition-colors"><ShoppingBag className="w-4 h-4"/> Add to Cart</button>
                <button onClick={()=>{addToCart(selectedProduct); setView('checkout')}} className="bg-[#C6A66B] text-black py-3.5 text-sm font-semibold hover:bg-[#E4C284] transition-colors">Buy Now</button>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                <div className="bg-[#141414] border border-[#1C1C1C] py-3"><Truck className="w-5 h-5 mx-auto text-[#C6A66B]"/><div className="text-[11px] mt-1">Free Shipping</div></div>
                <div className="bg-[#141414] border border-[#1C1C1C] py-3"><RefreshCw className="w-5 h-5 mx-auto text-[#C6A66B]"/><div className="text-[11px] mt-1">7-Day Return</div></div>
                <div className="bg-[#141414] border border-[#1C1C1C] py-3"><ShieldCheck className="w-5 h-5 mx-auto text-[#C6A66B]"/><div className="text-[11px] mt-1">Secure Pay</div></div>
              </div>
            </div>
          </div>
          {/* Related */}
          <div className="mt-10">
            <h3 className="bebas text-[22px] tracking-wide mb-4">RELATED PRODUCTS</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {PRODUCTS.filter(p=>p.id!==selectedProduct.id).slice(0,4).map(p=>(
                <div key={p.id} onClick={()=>setSelectedProduct(p)} className="bg-[#141414] border border-[#1C1C1C] cursor-pointer group">
                  <div className="aspect-[4/5] overflow-hidden"><img src={p.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/></div>
                  <div className="p-3"><div className="text-sm">{p.name}</div><div className="text-sm font-semibold">₹{p.price.toLocaleString()}</div></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {view==='cart' && (
        <section className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="bebas text-[32px] tracking-wide">SHOPPING CART ({cart.length})</h1>
            <button onClick={()=>setView('shop')} className="text-xs border border-[#292929] px-4 py-2 hover:bg-white hover:text-black">Continue Shopping</button>
          </div>
          {cart.length===0 ? (
            <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-12 text-center">
              <ShoppingBag className="w-12 h-12 mx-auto text-[#292929] mb-4"/>
              <div className="text-[#A1A1A1]">Your bag is empty</div>
              <button onClick={()=>setView('shop')} className="mt-4 bg-white text-black px-6 py-2 text-sm font-semibold">Shop Now</button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[1fr_360px] gap-6">
              <div className="space-y-3">
                <div className="text-[11px] tracking-[0.15em] text-[#A1A1A1]">YOUR BAG</div>
                {cart.map((c,idx)=>(
                  <div key={idx} className="bg-[#0F0F0F] border border-[#1C1C1C] p-4 flex gap-4">
                    <img src={c.product.image} className="w-20 h-24 object-cover bg-[#141414]" />
                    <div className="flex-1">
                      <div className="text-xs text-[#C6A66B]">{c.product.category}</div>
                      <div className="text-sm font-medium">{c.product.name}</div>
                      <div className="text-xs text-[#A1A1A1]">Size: {c.size} · Colour: {c.color}</div>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center border border-[#292929] bg-[#141414]">
                          <button onClick={()=>updateCartQty(idx,-1)} className="w-8 h-8 flex items-center justify-center hover:bg-[#1C1C1C]"><Minus className="w-3 h-3"/></button>
                          <span className="w-8 text-center text-xs">{c.qty}</span>
                          <button onClick={()=>updateCartQty(idx,1)} className="w-8 h-8 flex items-center justify-center hover:bg-[#1C1C1C]"><Plus className="w-3 h-3"/></button>
                        </div>
                        <button onClick={()=>removeCart(idx)} className="text-[#A1A1A1] hover:text-red-400"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold">₹{(c.product.price*c.qty).toLocaleString()}</div>
                  </div>
                ))}
              </div>
              <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5 h-fit sticky top-[70px]">
                <h3 className="text-sm font-semibold tracking-wide mb-4">ORDER SUMMARY</h3>
                <div className="flex gap-2 mb-4">
                  <input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Coupon code" className="flex-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm outline-none" />
                  <button onClick={()=>setCouponApplied(true)} className="bg-white text-black px-4 py-2 text-xs font-semibold">Apply</button>
                </div>
                {couponApplied && <div className="text-xs text-emerald-400 mb-3">✓ FIRST10 applied — 10% off</div>}
                <div className="space-y-2 text-sm border-t border-[#1C1C1C] pt-4">
                  <div className="flex justify-between text-[#A1A1A1]"><span>Subtotal</span><span className="text-white">₹{subtotal.toLocaleString()}</span></div>
                  <div className="flex justify-between text-[#A1A1A1]"><span>Discount (FIRST10)</span><span className="text-emerald-400">-₹{discount.toLocaleString()}</span></div>
                  <div className="flex justify-between text-[#A1A1A1]"><span>Delivery Charges</span><span className="text-white">₹{delivery}</span></div>
                  <div className="flex justify-between font-semibold text-base border-t border-[#1C1C1C] pt-3 mt-3"><span>Final Total</span><span>₹{total.toLocaleString()}</span></div>
                </div>
                <button onClick={()=>setView('checkout')} className="w-full bg-[#C6A66B] text-black py-3.5 text-sm font-semibold mt-5 hover:bg-[#E4C284]">Proceed to Checkout</button>
                <div className="flex items-center justify-center gap-2 text-[11px] text-[#A1A1A1] mt-3"><ShieldCheck className="w-4 h-4"/> Secure checkout · UPI · COD · Cards</div>
              </div>
            </div>
          )}
        </section>
      )}

      {view==='checkout' && (
        <section className="max-w-[1100px] mx-auto px-4 md:px-6 py-6">
          <div className="text-center mb-6">
            <div className="text-[11px] tracking-[0.2em] text-[#A1A1A1]">STEP 2 OF 2</div>
            <h1 className="bebas text-[32px] tracking-wide">CHECKOUT</h1>
          </div>
          <div className="grid lg:grid-cols-[1fr_360px] gap-6">
            <div className="space-y-4">
              <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
                <h3 className="text-sm font-semibold tracking-wide mb-4">1. CUSTOMER INFORMATION</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] tracking-[0.12em] text-[#A1A1A1]">Full Name</label>
                    <input value={checkoutForm.fullName} onChange={e=>setCheckoutForm(f=>({...f, fullName:e.target.value}))} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                  </div>
                  <div>
                    <label className="text-[11px] tracking-[0.12em] text-[#A1A1A1]">Mobile Number</label>
                    <input value={checkoutForm.phone} onChange={e=>setCheckoutForm(f=>({...f, phone:e.target.value}))} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[11px] tracking-[0.12em] text-[#A1A1A1]">Email Address</label>
                    <input value={checkoutForm.email} onChange={e=>setCheckoutForm(f=>({...f, email:e.target.value}))} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                  </div>
                </div>
              </div>
              <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
                <h3 className="text-sm font-semibold tracking-wide mb-4">2. DELIVERY ADDRESS</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <label className="text-[11px] tracking-[0.12em] text-[#A1A1A1]">Street Address</label>
                    <input value={checkoutForm.address} onChange={e=>setCheckoutForm(f=>({...f, address:e.target.value}))} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                  </div>
                  <div>
                    <label className="text-[11px] tracking-[0.12em] text-[#A1A1A1]">Town / City</label>
                    <input value={checkoutForm.city} onChange={e=>setCheckoutForm(f=>({...f, city:e.target.value}))} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                  </div>
                  <div>
                    <label className="text-[11px] tracking-[0.12em] text-[#A1A1A1]">PIN Code</label>
                    <input value={checkoutForm.pinCode} onChange={e=>setCheckoutForm(f=>({...f, pinCode:e.target.value}))} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                  </div>
                </div>
              </div>
              <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
                <h3 className="text-sm font-semibold tracking-wide mb-4">3. PAYMENT METHOD</h3>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    {k:'UPI', l:'UPI', d:'Instant UPI / QR'},
                    {k:'COD', l:'Cash on Delivery', d:'Pay on delivery'},
                    {k:'ONLINE', l:'Online Gateway', d:'Cards, Netbanking'},
                  ] as const).map(m=>(
                    <button type="button" key={m.k} onClick={()=>setPaymentMethod(m.k)} className={`border p-3 text-center cursor-pointer transition-colors ${paymentMethod===m.k?'border-[#C6A66B] bg-[#C6A66B]/10':'border-[#292929] bg-[#141414] hover:border-white/20'}`}>
                      <div className="text-xs font-semibold">{m.l}</div><div className="text-[11px] text-[#A1A1A1] mt-1">{m.d}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5 h-fit sticky top-[70px]">
              <h3 className="text-sm font-semibold mb-4">ORDER SUMMARY</h3>
              <div className="space-y-2">
                {cart.map((c,i)=>(
                  <div key={i} className="flex justify-between text-sm"><span className="text-[#A1A1A1]">{c.product.name} ({c.size}) × {c.qty}</span><span>₹{(c.product.price * c.qty).toLocaleString()}</span></div>
                ))}
              </div>
              <div className="border-t border-[#1C1C1C] mt-4 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#A1A1A1]"><span>Subtotal</span><span className="text-white">₹{subtotal.toLocaleString()}</span></div>
                <div className="flex justify-between text-[#A1A1A1]"><span>Discount</span><span className="text-emerald-400">-₹{discount.toLocaleString()}</span></div>
                <div className="flex justify-between text-[#A1A1A1]"><span>Delivery</span><span className="text-white">₹{delivery}</span></div>
                <div className="flex justify-between font-bold text-base border-t border-[#1C1C1C] pt-3"><span>Total Payable</span><span>₹{total.toLocaleString()}</span></div>
              </div>
              {orderError && <div className="mt-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-3 py-2">{orderError}</div>}
              <button onClick={handlePlaceOrder} disabled={orderSubmitting || cart.length===0} className="w-full bg-[#C6A66B] text-black py-3.5 text-sm font-semibold mt-5 hover:bg-[#E4C284] disabled:opacity-50">{orderSubmitting ? 'Confirming Order...' : 'Confirm & Place Order'}</button>
            </div>
          </div>
        </section>
      )}

      {view==='auth' && (
        <section className="max-w-[900px] mx-auto px-4 md:px-6 py-10">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-6 md:p-8">
              <div className="flex gap-2 mb-6">
                <button onClick={()=>setAuthTab('signin')} className={`flex-1 py-2.5 text-sm font-semibold border ${authTab==='signin'?'bg-white text-black border-white':'bg-transparent text-[#A1A1A1] border-[#292929]'}`}>Sign In</button>
                <button onClick={()=>setAuthTab('signup')} className={`flex-1 py-2.5 text-sm font-semibold border ${authTab==='signup'?'bg-white text-black border-white':'bg-transparent text-[#A1A1A1] border-[#292929]'}`}>Create Account</button>
              </div>
              {authTab==='signin' ? (
                <>
                  <h2 className="bebas text-[24px] tracking-wide">WELCOME BACK</h2>
                  <p className="text-xs text-[#A1A1A1] mt-1">Sign in to view orders, tracking, and saved addresses.</p>
                  <div className="space-y-3 mt-6">
                    <div><label className="text-[11px] text-[#A1A1A1]">Email or Mobile</label><input placeholder="you@email.com" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" /></div>
                    <div><label className="text-[11px] text-[#A1A1A1]">Password</label><input type="password" placeholder="••••••••" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" /></div>
                    <div className="flex justify-between text-xs"><label className="flex items-center gap-1.5 text-[#A1A1A1]"><input type="checkbox" className="accent-[#C6A66B]"/> Remember me</label><span className="text-[#C6A66B] cursor-pointer">Forgot Password?</span></div>
                    <button onClick={()=>setView('account')} className="w-full bg-[#C6A66B] text-black py-3 text-sm font-semibold hover:bg-[#E4C284]">Sign In</button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="bebas text-[24px] tracking-wide">JOIN FIRST LOOK</h2>
                  <p className="text-xs text-[#A1A1A1] mt-1">Create your account for faster checkout and order tracking.</p>
                  <div className="space-y-3 mt-6">
                    <input placeholder="Full Name" className="w-full bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none" />
                    <input placeholder="Mobile Number" className="w-full bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none" />
                    <input placeholder="Email Address" className="w-full bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none" />
                    <input type="password" placeholder="Password" className="w-full bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none" />
                    <button onClick={()=>setView('account')} className="w-full bg-white text-black py-3 text-sm font-semibold">Create Account</button>
                  </div>
                </>
              )}
            </div>
            <div className="bg-[#141414] border border-[#1C1C1C] p-6 flex flex-col justify-center">
              <div className="text-[11px] tracking-[0.2em] text-[#C6A66B]">MEMBER BENEFITS</div>
              <h3 className="bebas text-[28px] leading-none mt-2">SHOP FASTER.<br/>TRACK BETTER.</h3>
              <ul className="mt-6 space-y-3 text-sm text-[#A1A1A1]">
                <li className="flex gap-2"><Truck className="w-4 h-4 text-[#C6A66B] shrink-0"/> Free shipping on orders above ₹3,500</li>
                <li className="flex gap-2"><Clock className="w-4 h-4 text-[#C6A66B] shrink-0"/> Real-time order tracking</li>
                <li className="flex gap-2"><Heart className="w-4 h-4 text-[#C6A66B] shrink-0"/> Save wishlist & addresses</li>
                <li className="flex gap-2"><Gift className="w-4 h-4 text-[#C6A66B] shrink-0"/> Early access to drops</li>
              </ul>
              <div className="mt-6 p-3 bg-[#0F0F0F] border border-[#1C1C1C] flex items-center gap-3">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80" className="w-12 h-12 object-cover" />
                <div><div className="text-xs font-semibold">New Drop: Studio Capsule</div><div className="text-xs text-[#A1A1A1]">12 pieces · Limited</div></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {view==='account' && (
        <section className="max-w-[1100px] mx-auto px-4 md:px-6 py-6">
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] tracking-[0.15em] text-[#C6A66B]">MEMBER PROFILE</div>
              <h1 className="bebas text-[28px] leading-none">MY ACCOUNT</h1>
              <div className="text-sm text-[#A1A1A1] mt-1">Arjun Karthik · +91 98421 00412 · Sendurai, TN</div>
            </div>
            <div className="flex gap-2">
              <button className="bg-[#1C1C1C] border border-[#292929] px-4 py-2 text-xs">My Orders & Tracking</button>
              <button className="bg-[#1C1C1C] border border-[#292929] px-4 py-2 text-xs">Saved Addresses</button>
              <button className="bg-[#C6A66B] text-black px-4 py-2 text-xs font-semibold">Wishlist (2)</button>
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
                <h3 className="text-sm font-semibold mb-4">RECENT ORDERS & TRACKING</h3>
                <div className="bg-[#141414] border border-[#1C1C1C] p-4">
                  <div className="flex justify-between text-sm"><span className="font-medium">Order #FL-2026-0842</span><span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1">Shipped</span></div>
                  <div className="text-xs text-[#A1A1A1] mt-1">Placed on 12 Dec 2026 · 2 Items · ₹4,057</div>
                  <div className="flex items-center gap-2 mt-4">
                    {['Confirmed','Packed','Shipped','Delivered'].map((s,i)=>(
                      <div key={s} className="flex items-center gap-2 flex-1">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${i<=2?'bg-[#C6A66B] text-black':'bg-[#1C1C1C] text-[#A1A1A1] border border-[#292929]'}`}>{i<2?'✓':i===2?'●':'○'}</div>
                        <span className={`text-[11px] hidden sm:block ${i<=2?'text-white':'text-[#A1A1A1]'}`}>{s}</span>
                        {i<3 && <div className={`flex-1 h-[2px] ${i<2?'bg-[#C6A66B]':'bg-[#1C1C1C]'}`} />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
                <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-semibold">SAVED ADDRESSES</h3><button className="text-xs bg-white text-black px-3 py-1.5">+ Add New</button></div>
                <div className="bg-[#141414] border border-[#292929] p-4">
                  <div className="text-xs bg-[#C6A66B] text-black inline px-2 py-1 font-bold">Default · Home</div>
                  <div className="text-sm mt-2">14, Main Bazaar Road, Sendurai, Ariyalur District, Tamil Nadu 621714</div>
                  <div className="text-xs text-[#A1A1A1] mt-1">+91 98421 00412</div>
                </div>
              </div>
            </div>
            <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
              <h3 className="text-sm font-semibold mb-4">WISHLIST (2)</h3>
              <div className="space-y-3">
                {PRODUCTS.filter(p=>wishlist.includes(p.id)).map(p=>(
                  <div key={p.id} className="flex gap-3 bg-[#141414] border border-[#1C1C1C] p-3">
                    <img src={p.image} className="w-14 h-16 object-cover" />
                    <div className="flex-1"><div className="text-sm leading-tight">{p.name}</div><div className="text-sm font-semibold">₹{p.price.toLocaleString()}</div></div>
                    <button onClick={()=>setWishlist(w=>w.filter(id=>id!==p.id))} className="text-[#A1A1A1] hover:text-red-400"><Trash2 className="w-4 h-4"/></button>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-[#141414] border border-[#1C1C1C]">
                <div className="text-xs font-semibold">Profile Details</div>
                <div className="text-xs text-[#A1A1A1] mt-2 space-y-1">
                  <div>Email: arjun@email.com</div>
                  <div>Member since: Jan 2024</div>
                  <div>Orders: 6 · Total: ₹14,820</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {view==='orderConfirmed' && (
        <section className="max-w-[700px] mx-auto px-4 md:px-6 py-10 text-center">
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-8">
            <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center mx-auto"><span className="text-white text-xl">✓</span></div>
            <div className="text-[11px] tracking-[0.2em] text-[#A1A1A1] mt-4">THANK YOU FOR YOUR ORDER</div>
            <h1 className="bebas text-[36px] tracking-wide mt-1">ORDER CONFIRMED</h1>
            <div className="text-sm text-[#A1A1A1]">Order ID: <span className="text-white font-semibold">{confirmedOrder?.id || '#FL-2026-0843'}</span> · Status: <span className="text-emerald-400">{confirmedOrder?.status || 'Confirmed'}</span></div>
            <div className="text-left bg-[#141414] border border-[#1C1C1C] p-4 mt-6">
              <div className="text-xs tracking-[0.15em] text-[#A1A1A1] mb-3">PURCHASED ITEMS</div>
              {cart.map((c,i)=>(
                <div key={i} className="flex justify-between py-2 border-b border-[#1C1C1C] last:border-0">
                  <span className="text-sm">{c.product.name} <span className="text-[#A1A1A1]">Size {c.size} · Qty {c.qty}</span></span>
                  <span className="text-sm font-semibold">₹{(c.product.price * c.qty).toLocaleString()}</span>
                </div>
              ))}
              <div className="pt-3 space-y-1 text-sm">
                <div className="flex justify-between text-[#A1A1A1]"><span>Delivery Information</span><span className="text-white text-right">{checkoutForm.fullName} · {checkoutForm.phone}<br/>{checkoutForm.address}, {checkoutForm.city}, TN {checkoutForm.pinCode}</span></div>
                <div className="flex justify-between font-bold border-t border-[#1C1C1C] pt-3 mt-3"><span>Total Paid ({paymentMethod})</span><span>₹{total.toLocaleString()}</span></div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button onClick={()=>setView('shop')} className="border border-[#292929] py-3 text-sm hover:bg-white hover:text-black">Continue Shopping</button>
              <button onClick={()=>setView('account')} className="bg-[#C6A66B] text-black py-3 text-sm font-semibold hover:bg-[#E4C284]">Track Order</button>
            </div>
          </div>
        </section>
      )}

      {view==='contact' && (
        <section className="max-w-[1100px] mx-auto px-4 md:px-6 py-8">
          <div className="text-[11px] tracking-[0.2em] text-[#C6A66B]">SENDURAI · TAMIL NADU</div>
          <h1 className="bebas text-[36px] tracking-wide">CONTACT & VISIT</h1>
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-6">
              <h3 className="text-sm font-semibold mb-4">SEND A MESSAGE</h3>
              <div className="space-y-3">
                <input value={contactForm.name} onChange={e=>setContactForm(f=>({...f, name:e.target.value}))} placeholder="Your Name" className="w-full bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                <input value={contactForm.phone} onChange={e=>setContactForm(f=>({...f, phone:e.target.value}))} placeholder="Mobile / WhatsApp" className="w-full bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                <textarea value={contactForm.message} onChange={e=>setContactForm(f=>({...f, message:e.target.value}))} placeholder="Inquiry" rows={4} className="w-full bg-[#141414] border border-[#292929] px-3 py-2.5 text-sm outline-none focus:border-[#C6A66B]" />
                {contactFeedback && (
                  <div className={`text-xs px-3 py-2 border ${contactFeedback.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
                    {contactFeedback.text}
                  </div>
                )}
                <button onClick={handleContactSubmit} disabled={contactSubmitting} className="w-full bg-[#C6A66B] text-black py-3 text-sm font-semibold hover:bg-[#E4C284] disabled:opacity-50">{contactSubmitting ? 'Sending...' : 'Send Inquiry'}</button>
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-6">
                <h3 className="text-sm font-semibold mb-3">STORE DETAILS</h3>
                <div className="text-sm text-[#A1A1A1] leading-relaxed">
                  First Look Menswear, Sendurai, Tamil Nadu, India<br/>
                  Phone: +91 XXXXX XXXXX · Hours: To Be Updated
                </div>
                <div className="flex gap-2 mt-4">
                  <a className="flex items-center gap-1.5 bg-[#25D366] text-white px-3 py-1.5 text-xs"><Phone className="w-3 h-3"/> WhatsApp Store</a>
                  <a className="flex items-center gap-1.5 bg-[#1C1C1C] border border-[#292929] px-3 py-1.5 text-xs"><Instagram className="w-3 h-3"/> Instagram</a>
                </div>
              </div>
              <div className="bg-[#141414] border border-[#1C1C1C] h-[220px] flex flex-col items-center justify-center text-center p-6">
                <MapPin className="w-8 h-8 text-[#C6A66B] mb-2"/>
                <div className="text-xs tracking-[0.15em] text-[#A1A1A1]">SENDURAI MAP EMBED PLACEHOLDER</div>
                <div className="text-xs text-[#A1A1A1] mt-1">Google Maps iframe placeholder for store coordinates.</div>
                <div className="text-[11px] text-[#C6A66B] mt-2">11.2°N, 79.1°E · Ariyalur District</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer — editorial, restrained */}
      <footer className="bg-[#0A0A0A] border-t border-white/[0.06] mt-12">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10">
          <div className="grid md:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-3"><div className="w-8 h-8 bg-white text-black flex items-center justify-center font-bold text-[11px] tracking-[0.12em]">FL</div><span className="bebas text-[18px] tracking-[0.12em]">FIRST LOOK</span><span className="text-[10px] tracking-[0.16em] text-white/40 border-l border-white/10 pl-3 ml-1">MENSWEAR</span></div>
              <p className="text-[12.5px] text-[#A1A1A1] mt-4 leading-relaxed max-w-[320px]">Confident, sharp and understated. Dark luxury editorial fashion with modern streetwear restraint.</p>
              <div className="text-[11px] tracking-[0.08em] text-white/40 mt-3">SENDURAI · TAMIL NADU · INDIA</div>
            </div>
            <div><div className="text-[11px] tracking-[0.14em] text-white mb-4">SHOP</div><div className="space-y-2.5 text-[12.5px] text-[#A1A1A1]"><div className="hover:text-white cursor-pointer transition-colors">Collections</div><div className="hover:text-white cursor-pointer transition-colors">Shop All</div><div className="hover:text-white cursor-pointer transition-colors">New Arrivals</div><div className="hover:text-white cursor-pointer transition-colors">Trending</div></div></div>
            <div><div className="text-[11px] tracking-[0.14em] text-white mb-4">SUPPORT</div><div className="space-y-2.5 text-[12.5px] text-[#A1A1A1]"><div className="hover:text-white cursor-pointer transition-colors">Contact & Store</div><div className="hover:text-white cursor-pointer transition-colors">Shipping & Returns</div><div className="hover:text-white cursor-pointer transition-colors">Size Guide</div><div className="hover:text-white cursor-pointer transition-colors">FAQs</div></div></div>
            <div><div className="text-[11px] tracking-[0.14em] text-white mb-4">VISIT</div><div className="text-[12.5px] text-[#A1A1A1] leading-relaxed">First Look Menswear<br/>Main Bazaar Road, Sendurai<br/>Ariyalur District, TN 621714<br/><span className="text-white/60">+91 XXXXX XXXXX</span></div></div>
          </div>
          <div className="border-t border-white/[0.06] mt-10 pt-5 flex flex-wrap justify-between gap-3 text-[11px] tracking-[0.06em] text-white/40">
            <span>© 2026 FIRST LOOK MENSWEAR — SENDURAI, TAMIL NADU</span>
            <span className="flex gap-5"><span className="hover:text-white cursor-pointer">Privacy</span><span className="hover:text-white cursor-pointer">Terms</span><span className="hover:text-white cursor-pointer">Shipping</span></span>
          </div>
        </div>
      </footer>
    </div>
  )
}

// 3D Studio Hero Canvas — fixed drag-to-orbit + scroll-to-dolly
function StudioHeroCanvas({ scrollY, onShop, onCollections }: { scrollY:number, onShop:()=>void, onCollections:()=>void }){
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const mouseRef = useRef({x:0,y:0})
  const orbitRef = useRef({ yaw: 0, pitch: 0, isDragging: false, startX: 0, startY: 0, startYaw: 0, startPitch: 0 })
  const dollyRef = useRef({ zoom: 1, targetZoom: 1 })
  const [isPlaying, setIsPlaying] = useState(true)
  const [orbitInfo, setOrbitInfo] = useState({ yaw: 0, pitch: 0 })
  const [dolly, setDolly] = useState(1)
  const rafRef = useRef(0)

  useEffect(()=>{
    const canvas = canvasRef.current
    const container = containerRef.current
    if(!canvas || !container) return
    const ctx = canvas.getContext('2d')
    if(!ctx) return
    let t=0
    const dpr = Math.min(window.devicePixelRatio||1, 2)
    const particles = Array.from({length: 80}, ()=>({
      x: Math.random()*2-1,
      y: Math.random()*2-1,
      z: Math.random()*2-1,
      s: Math.random()*1.2+0.3,
      o: Math.random()*0.6+0.2,
    }))

    const resize = ()=>{
      const rect = container.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      canvas.style.width = rect.width + 'px'
      canvas.style.height = rect.height + 'px'
      ctx.setTransform(dpr,0,0,dpr,0,0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw)
      if(!isPlaying) return
      t+=0.008
      // smooth dolly lerp
      dollyRef.current.zoom += (dollyRef.current.targetZoom - dollyRef.current.zoom) * 0.08
      // smooth orbit lerp for inertia
      const orbit = orbitRef.current
      const w = canvas.width / dpr
      const h = canvas.height / dpr
      ctx.clearRect(0,0,w,h)

      // vignette
      const grad = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*0.85)
      grad.addColorStop(0,'#141414')
      grad.addColorStop(0.5,'#0a0a0a')
      grad.addColorStop(1,'#050505')
      ctx.fillStyle=grad
      ctx.fillRect(0,0,w,h)

      // orbit offsets affect camera
      const yaw = orbit.yaw
      const pitch = orbit.pitch
      const camX = mouseRef.current.x * 30 + Math.sin(yaw*0.015)*60
      const camY = mouseRef.current.y * 10 + pitch*0.4
      const horizon = h*0.62 + pitch*0.3

      ctx.strokeStyle='rgba(198,166,107,0.07)'
      ctx.lineWidth=1
      for(let i=-8;i<=8;i++){
        ctx.beginPath()
        const x1 = w/2 + (i*60 + camX + yaw*0.6) * 1.2
        ctx.moveTo(x1, horizon+camY)
        ctx.lineTo(w/2 + (i*120 + camX*2 + yaw*0.8)*0.6, h)
        ctx.stroke()
      }
      for(let y=0;y<6;y++){
        const py = horizon + y*18 + (t*20)%18
        ctx.beginPath()
        ctx.moveTo(0, py)
        ctx.lineTo(w, py)
        ctx.stroke()
      }

      // architectural rings — orbit rotates them, dolly scales them
      const baseZoom = dollyRef.current.zoom
      const cx = w/2 + mouseRef.current.x*40 + Math.sin(yaw*0.012)*18
      const cy = h*0.48 + mouseRef.current.y*20 - scrollY*0.12 + pitch*0.5
      const depth = baseZoom * (1 + scrollY*0.00025)
      ;[1,1.6,2.2].forEach((_,i)=>{
        const radius = (w*0.18 + i*42) * depth
        // orbit skew: yaw tilts ellipse
        const skew = Math.sin(yaw*0.02 + i)*0.08
        const alpha = 0.18 - i*0.04
        if(alpha<=0) return
        ctx.strokeStyle=`rgba(198,166,107,${alpha})`
        ctx.lineWidth=1.2
        ctx.beginPath()
        ctx.ellipse(cx + skew*20, cy, radius, radius*0.42, skew*0.15, 0, Math.PI*2)
        ctx.stroke()
        ctx.strokeStyle=`rgba(228,194,132,${alpha*0.5})`
        ctx.lineWidth=0.5
        ctx.beginPath()
        ctx.ellipse(cx + skew*20, cy, radius-1, radius*0.42-1, skew*0.15, 0, Math.PI*2)
        ctx.stroke()
      })

      // central garment — orbit yaws the mannequin, dolly scales it
      const scale = baseZoom * (0.92 + Math.sin(t)*0.015)
      ctx.save()
      ctx.translate(cx, cy+8)
      // apply yaw as horizontal shear + scale for pseudo-3D
      const yawRad = yaw * 0.008
      ctx.transform(Math.cos(yawRad), 0, -Math.sin(yawRad)*0.25, 1, 0, 0)
      ctx.scale(scale, scale)
      // shadow — shrinks with dolly
      ctx.fillStyle='rgba(0,0,0,0.5)'
      ctx.beginPath()
      ctx.ellipse(0, 110, 52, 12, 0, 0, Math.PI*2)
      ctx.fill()
      const bodyGrad = ctx.createLinearGradient(-40,-90,40,100)
      bodyGrad.addColorStop(0,'#2a2a2a')
      bodyGrad.addColorStop(0.5,'#1a1a1a')
      bodyGrad.addColorStop(1,'#0f0f0f')
      ctx.fillStyle=bodyGrad
      ctx.beginPath()
      ctx.moveTo(-38,-72)
      ctx.bezierCurveTo(-36,-82, 36,-82, 38,-72)
      ctx.lineTo(32,78)
      ctx.bezierCurveTo(20,88, -20,88, -32,78)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle='rgba(198,166,107,0.9)'
      ctx.lineWidth=1.2
      ctx.beginPath()
      ctx.moveTo(-12,-72)
      ctx.lineTo(-6,-58)
      ctx.lineTo(6,-58)
      ctx.lineTo(12,-72)
      ctx.stroke()
      ctx.fillStyle='#C6A66B'
      for(let i=0;i<4;i++){
        ctx.beginPath()
        ctx.arc(0, -28 + i*22, 2.2, 0, Math.PI*2)
        ctx.fill()
      }
      ctx.strokeStyle='rgba(255,255,255,0.12)'
      ctx.lineWidth=1
      ctx.strokeRect(-28,-24,22,14)
      ctx.strokeRect(6,-24,22,14)
      ctx.fillStyle='rgba(255,255,255,0.06)'
      ctx.beginPath()
      ctx.moveTo(-38,-72)
      ctx.lineTo(-18,-72)
      ctx.lineTo(-14,78)
      ctx.lineTo(-32,78)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      // gold dust — orbit drifts them
      particles.forEach(p=>{
        const px = cx + p.x*220 + Math.sin(t*0.6 + p.y*3 + yaw*0.01)*12
        const py = cy + p.y*140 + Math.cos(t*0.5 + p.x*2)*8
        const pz = p.z
        const size = p.s * baseZoom * (1 + pz*0.3)
        const alpha = p.o * (0.7 + Math.sin(t*2 + p.x*10)*0.3)
        const mx = mouseRef.current.x*10*(1+pz) + yaw*0.15
        const my = mouseRef.current.y*8*(1+pz)
        ctx.fillStyle=`rgba(198,166,107,${alpha})`
        ctx.shadowColor='rgba(198,166,107,0.8)'
        ctx.shadowBlur=6
        ctx.beginPath()
        ctx.arc(px+mx, py+my, size, 0, Math.PI*2)
        ctx.fill()
        ctx.shadowBlur=0
        if(p.s>1){
          ctx.strokeStyle=`rgba(228,194,132,${alpha*0.3})`
          ctx.lineWidth=0.6
          ctx.beginPath()
          ctx.moveTo(px+mx, py+my)
          ctx.lineTo(px+mx - 4, py+my - 2)
          ctx.stroke()
        }
      })

      const beamGrad = ctx.createLinearGradient(cx,0,cx,cy-60)
      beamGrad.addColorStop(0,'rgba(198,166,107,0.08)')
      beamGrad.addColorStop(1,'rgba(198,166,107,0)')
      ctx.fillStyle=beamGrad
      ctx.beginPath()
      ctx.moveTo(cx-90,0)
      ctx.lineTo(cx+90,0)
      ctx.lineTo(cx+18,cy-60)
      ctx.lineTo(cx-18,cy-60)
      ctx.closePath()
      ctx.fill()
    }
    draw()
    return ()=>{ cancelAnimationFrame(rafRef.current); ro.disconnect() }
  },[scrollY, isPlaying])

  // pointer handlers for orbit
  const onPointerDown = (e: React.PointerEvent)=>{
    const o = orbitRef.current
    o.isDragging = true
    o.startX = e.clientX
    o.startY = e.clientY
    o.startYaw = o.yaw
    o.startPitch = o.pitch
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent)=>{
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    // always update parallax
    mouseRef.current.x = ((e.clientX - rect.left)/rect.width -0.5)
    mouseRef.current.y = ((e.clientY - rect.top)/rect.height -0.5)
    const o = orbitRef.current
    if(!o.isDragging) return
    const dx = e.clientX - o.startX
    const dy = e.clientY - o.startY
    o.yaw = o.startYaw + dx * 0.6
    o.pitch = Math.max(-80, Math.min(80, o.startPitch + dy * 0.4))
    setOrbitInfo({ yaw: Math.round(o.yaw), pitch: Math.round(o.pitch) })
  }
  const onPointerUp = (e: React.PointerEvent)=>{
    orbitRef.current.isDragging = false
    try{ (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)}catch{ /* pointer capture already released */ }
  }
  const onWheel = (e: React.WheelEvent)=>{
    // dolly: scroll to zoom — prevent page scroll when over hero
    e.preventDefault()
    const delta = e.deltaY * 0.0012
    const next = Math.max(0.7, Math.min(1.6, dollyRef.current.targetZoom - delta))
    dollyRef.current.targetZoom = next
    setDolly(next)
  }
  const handleMouseMoveOnly = (e: React.MouseEvent)=>{
    const rect=(e.currentTarget as HTMLDivElement).getBoundingClientRect()
    mouseRef.current.x = ((e.clientX - rect.left)/rect.width -0.5)
    mouseRef.current.y = ((e.clientY - rect.top)/rect.height -0.5)
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onWheel={onWheel}
      onMouseMove={handleMouseMoveOnly}
      className="relative h-[560px] md:h-[640px] overflow-hidden bg-[#050505] border-b border-[#1C1C1C] select-none touch-none cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'none' }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" style={{width:'100%',height:'100%'}} />
      {/* overlay content — allow drag through, but buttons remain clickable */}
      <div className="absolute inset-0 flex flex-col justify-center max-w-[1400px] mx-auto px-4 md:px-6 pointer-events-none">
        <div className="max-w-[560px] pointer-events-auto">
          <div className="inline-flex items-center gap-2 bg-[#C6A66B]/10 border border-[#C6A66B]/20 px-3 py-1.5 text-[11px] tracking-[0.15em] text-[#E4C284]">
            <Sparkles className="w-3 h-3"/> 3D STUDIO LIVE · DRAG TO ORBIT · SCROLL TO DOLLY
          </div>
          <h1 className="bebas text-[42px] md:text-[64px] leading-[0.9] tracking-wide mt-4">
            CRAFTED FOR<br/>
            <span className="text-[#C6A66B]">PRESENCE.</span><br/>
            BUILT FOR<br/>
            EVERY DAY.
          </h1>
          <p className="text-sm text-[#A1A1A1] leading-relaxed mt-4 max-w-[480px]">
            First Look Menswear — Sendurai's dark luxury menswear house. Structured silhouettes, heavyweight fabrics, and 3D depth. Drag to orbit the studio · Scroll to dolly.
          </p>
          <div className="flex gap-3 mt-6">
            <button onClick={onShop} className="bg-white text-black px-6 py-3 text-sm font-semibold flex items-center gap-2 hover:bg-[#EAEAEA] transition-colors cursor-pointer">Shop Collection <ArrowRight className="w-4 h-4"/></button>
            <button onClick={onCollections} className="border border-white/20 bg-white/5 backdrop-blur px-6 py-3 text-sm hover:bg-white hover:text-black transition-colors cursor-pointer">Explore 3D Capsules</button>
          </div>
          <div className="flex items-center gap-4 mt-6 text-[11px] tracking-[0.12em] text-[#A1A1A1]">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"/> LIVE STUDIO</span>
            <span>·</span>
            <span>3-POINT LIGHTING</span>
            <span>·</span>
            <span>GOLD DUST PARTICLES</span>
          </div>
        </div>
      </div>
      {/* bottom controls */}
      <div className="absolute bottom-4 left-4 md:left-6 flex items-center gap-2 pointer-events-auto">
        <button onClick={()=>setIsPlaying(!isPlaying)} className="w-9 h-9 bg-black/60 backdrop-blur border border-white/10 flex items-center justify-center hover:bg-black/80 cursor-pointer">
          {isPlaying?<Pause className="w-4 h-4"/>:<Play className="w-4 h-4"/>}
        </button>
        <div className="bg-black/60 backdrop-blur border border-white/10 px-3 py-2 text-[11px] tracking-wide flex items-center gap-2">
          <span className="w-2 h-2 bg-[#C6A66B] rounded-full animate-pulse"/> YAW {orbitInfo.yaw}° · PITCH {orbitInfo.pitch}° · DOLLY {dolly.toFixed(2)}×
        </div>
        <button onClick={()=>{ orbitRef.current.yaw=0; orbitRef.current.pitch=0; dollyRef.current.targetZoom=1; setOrbitInfo({yaw:0,pitch:0}); setDolly(1)}} className="hidden sm:flex items-center gap-1 bg-black/60 backdrop-blur border border-white/10 px-3 py-2 text-[11px] hover:bg-black/80 cursor-pointer"><RotateCcw className="w-3 h-3"/> Reset</button>
      </div>
      <div className="absolute bottom-4 right-4 md:right-6 hidden md:flex items-center gap-2 text-[11px] text-white/70 pointer-events-none">
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#C6A66B] rounded-full animate-pulse"/> DRAG TO ORBIT</span>
        <span className="w-8 h-[1px] bg-white/20"/>
        <span>SCROLL TO DOLLY</span>
      </div>
      {/* depth markers — react to dolly */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-3 pointer-events-none">
        {[0,1,2].map(i=>{
          const active = dolly > 1.2 ? i===2 : dolly < 0.9 ? i===0 : i===1
          return <div key={i} className={`w-[2px] transition-all ${active?'h-12 bg-[#C6A66B]':'h-6 bg-white/20'}`} />
        })}
      </div>
      {/* drag hint */}
      <div className="absolute top-4 right-4 md:right-6 bg-black/60 backdrop-blur border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.15em] text-white/60 pointer-events-none hidden md:block">
        HOLD + DRAG ANYWHERE · WHEEL TO ZOOM
      </div>
    </div>
  )
}

function Product3DViewer({ product }: { product: Product }){
  const [rot, setRot] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const [zoom, setZoom] = useState(1)
  const startX = useRef(0)
  const startRot = useRef(0)

  useEffect(()=>{
    if(!autoRotate || isDragging) return
    const id=setInterval(()=>setRot(r=> (r+0.6)%360), 30)
    return ()=>clearInterval(id)
  },[autoRotate, isDragging])

  const onDown = (e: React.PointerEvent)=>{
    setIsDragging(true); setAutoRotate(false)
    startX.current=e.clientX; startRot.current=rot
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent)=>{
    if(!isDragging) return
    const dx=e.clientX - startX.current
    setRot( (startRot.current + dx*0.5) % 360 )
  }
  const onUp = ()=> setIsDragging(false)

  const angleLabel = rot<45||rot>315 ? 'Front · 0°' : rot<135 ? 'Side · 90°' : rot<225 ? 'Back · 180°' : 'Side · 270°'

  return (
    <div className="bg-[#0F0F0F] border border-[#1C1C1C] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1C1C1C] bg-[#141414]/50">
        <div className="flex items-center gap-2 text-[11px] tracking-[0.12em]">
          <span className="bg-[#C6A66B] text-black px-2 py-1 font-bold">360° · WebGL 3D</span>
          <span className="text-[#A1A1A1] hidden sm:inline">Drag to Rotate</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={()=>setAutoRotate(!autoRotate)} className={`w-8 h-8 border flex items-center justify-center ${autoRotate?'bg-[#C6A66B] text-black border-[#C6A66B]':'bg-[#1C1C1C] border-[#292929] text-[#A1A1A1]'}`}><RotateCcw className="w-4 h-4"/></button>
          <button onClick={()=>setZoom(z=>Math.min(1.6,z+0.1))} className="w-8 h-8 bg-[#1C1C1C] border border-[#292929] flex items-center justify-center text-[#A1A1A1]"><Plus className="w-4 h-4"/></button>
          <button onClick={()=>setZoom(z=>Math.max(0.8,z-0.1))} className="w-8 h-8 bg-[#1C1C1C] border border-[#292929] flex items-center justify-center text-[#A1A1A1]"><Minus className="w-4 h-4"/></button>
          <button className="w-8 h-8 bg-[#1C1C1C] border border-[#292929] flex items-center justify-center text-[#A1A1A1]"><Maximize2 className="w-4 h-4"/></button>
        </div>
      </div>
      <div
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}
        className="relative h-[420px] bg-[#080808] flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing select-none"
        style={{touchAction:'none'}}
      >
        {/* studio lights */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-[#C6A66B]/[0.07] blur-[40px] rounded-full" />
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#C6A66B]/20 to-transparent" />
          <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage:'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize:'32px 32px'}} />
        </div>
        {/* 3D garment with CSS 3D */}
        <div className="relative" style={{transform:`scale(${zoom})`}}>
          <div className="w-[240px] h-[320px] relative" style={{perspective:'800px'}}>
            <div className="absolute inset-0 flex items-center justify-center" style={{transform:`rotateY(${rot}deg)`, transformStyle:'preserve-3d', transition: isDragging?'none':'transform 0.1s linear'}}>
              {/* front face */}
              <div className="absolute w-[200px] h-[300px] bg-[#1a1a1a] border border-[#2a2a2a] flex flex-col items-center justify-center overflow-hidden" style={{transform:'translateZ(18px)', backfaceVisibility:'hidden'}}>
                <img src={product.image} className="w-full h-full object-cover opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-white/5" />
              </div>
              {/* back face */}
              <div className="absolute w-[200px] h-[300px] bg-[#141414] border border-[#2a2a2a] flex items-center justify-center" style={{transform:'rotateY(180deg) translateZ(18px)', backfaceVisibility:'hidden'}}>
                <div className="text-[10px] tracking-[0.2em] text-[#A1A1A1]">BACK VIEW</div>
              </div>
              {/* side edges */}
              <div className="absolute w-[36px] h-[300px] bg-[#0f0f0f] border border-[#1C1C1C]" style={{transform:'rotateY(90deg) translateZ(100px)'}} />
              <div className="absolute w-[36px] h-[300px] bg-[#0f0f0f] border border-[#1C1C1C]" style={{transform:'rotateY(-90deg) translateZ(100px)'}} />
            </div>
          </div>
          {/* shadow */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[180px] h-[20px] bg-black/60 blur-[12px] rounded-full" />
        </div>
        {/* angle badge */}
        <div className="absolute top-4 left-4 bg-black/70 backdrop-blur border border-white/10 px-3 py-1.5 text-xs flex items-center gap-2">
          <span className="w-2 h-2 bg-[#C6A66B] rounded-full animate-pulse"/> {angleLabel}
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/70 backdrop-blur border border-white/10 px-3 py-1.5">
          <div className="w-24 h-[2px] bg-white/20 relative overflow-hidden">
            <div className="absolute top-0 h-full bg-[#C6A66B]" style={{left: `${(rot%360)/360*100}%`, width:'20%', transform:'translateX(-50%)'}} />
          </div>
          <span className="text-[11px] text-white/70">{Math.round(rot)}°</span>
        </div>
        <div className="absolute top-4 right-4 text-[11px] text-white/50 border border-white/10 px-2 py-1 bg-black/40">3-POINT STUDIO LIGHTING</div>
      </div>
      <div className="grid grid-cols-4 gap-2 p-3 bg-[#141414] border-t border-[#1C1C1C]">
        {[0,90,180,270].map(a=>(
          <button key={a} onClick={()=>setRot(a)} className={`py-2 text-xs border ${Math.abs(rot-a)<15 || Math.abs(rot-a-360)<15 ?'bg-white text-black border-white':'bg-[#0F0F0F] border-[#292929] text-[#A1A1A1] hover:text-white'}`}>{a===0?'Front':a===90?'Side':a===180?'Back':'Side'} · {a}°</button>
        ))}
      </div>
    </div>
  )
}

// ADMIN COMPONENTS
function AdminOverview(){
  return (
    <div className="space-y-6">
      <div>
        <h1 className="bebas text-[28px] tracking-wide">DASHBOARD OVERVIEW</h1>
        <p className="text-xs text-[#A1A1A1]">First Look Menswear · Sendurai · Live store metrics</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {l:'Total Revenue', v:'₹4,82,900', s:'+14.2% MoM', c:'text-emerald-400'},
          {l:"Today's Sales", v:'₹18,450', s:'9 Orders', c:'text-white'},
          {l:'Total Orders', v:'312', s:'14 Pending', c:'text-amber-400'},
          {l:'Total Products', v:'64', s:'4 Categories', c:'text-white'},
        ].map(card=>(
          <div key={card.l} className="bg-[#0F0F0F] border border-[#1C1C1C] p-4">
            <div className="text-[11px] tracking-[0.12em] text-[#A1A1A1]">{card.l}</div>
            <div className="text-[22px] font-bold mt-1">{card.v}</div>
            <div className={`text-xs mt-1 ${card.c}`}>{card.s}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-semibold">REVENUE GRAPH (7 DAYS)</h3><span className="text-xs text-[#A1A1A1]">INR · Daily Trend</span></div>
          <div className="h-[160px] flex items-end gap-2">
            {[
              {d:'Mon',v:12000},{d:'Tue',v:18500},{d:'Wed',v:14200},{d:'Thu',v:21000},{d:'Fri',v:16500},{d:'Sat',v:22500},{d:'Sun',v:18450},
            ].map(b=>(
              <div key={b.d} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-[#1C1C1C] relative" style={{height:120}}>
                  <div className="absolute bottom-0 w-full bg-[#C6A66B]" style={{height: `${(b.v/22500)*100}%`}} />
                </div>
                <span className="text-[11px] text-[#A1A1A1]">{b.d}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-sm font-semibold mb-4">BEST-SELLING PRODUCTS</h3>
          <div className="space-y-3">
            {PRODUCTS.slice(0,4).map(p=>(
              <div key={p.id} className="flex items-center gap-3">
                <img src={p.image} className="w-10 h-10 object-cover bg-[#141414]" />
                <div className="flex-1"><div className="text-xs font-medium leading-tight">{p.name}</div><div className="text-[11px] text-[#A1A1A1]">{p.sold} Sold</div></div>
                <div className="w-16 h-1.5 bg-[#1C1C1C]"><div className="h-full bg-[#C6A66B]" style={{width: `${(p.sold||10)/42*100}%`}} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-semibold">RECENT ORDERS</h3><span className="text-xs text-[#C6A66B]">View All</span></div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-[#A1A1A1]"><tr><th className="text-left py-2">Order ID</th><th className="text-left">Customer</th><th className="text-left">Amount</th><th className="text-left">Status</th></tr></thead>
              <tbody>
                <tr className="border-t border-[#1C1C1C]"><td className="py-2">#FL-2026-0843</td><td>Arjun Karthik</td><td>₹4,057</td><td><span className="bg-amber-500/20 text-amber-400 px-2 py-1 text-[11px]">Confirmed</span></td></tr>
                <tr className="border-t border-[#1C1C1C]"><td className="py-2">#FL-2026-0842</td><td>Praveen Raj</td><td>₹2,499</td><td><span className="bg-blue-500/20 text-blue-400 px-2 py-1 text-[11px]">Shipped</span></td></tr>
                <tr className="border-t border-[#1C1C1C]"><td className="py-2">#FL-2026-0841</td><td>Vignesh S.</td><td>₹1,899</td><td><span className="bg-emerald-500/20 text-emerald-400 px-2 py-1 text-[11px]">Delivered</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-sm font-semibold mb-4">INVENTORY & ACTIVITY</h3>
          <div className="space-y-3 text-xs">
            <div className="flex gap-2 p-2 bg-amber-500/10 border border-amber-500/20"><span className="text-amber-400">⚠</span><span>Low Stock: Charcoal Overshirt (Size L) 2 units remaining</span></div>
            <div className="flex gap-2 p-2 bg-[#141414] border border-[#1C1C1C]"><span>👤</span><span>New customer registered: Karthik M. 18 mins ago</span></div>
            <div className="flex gap-2 text-[#A1A1A1]"><Clock className="w-4 h-4"/> 5 Low Stock Alerts · 2 Out of Stock</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function AdminProducts({onEdit}:{onEdit:(p:Product)=>void}){
  const [q,setQ]=useState('')
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-3 mb-4">
        <h1 className="bebas text-[24px] tracking-wide">PRODUCT MANAGEMENT</h1>
        <button className="bg-[#C6A66B] text-black px-4 py-2 text-xs font-semibold flex items-center gap-1"><Plus className="w-4 h-4"/> Add New Product</button>
      </div>
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {['All Categories','Casual Wear','Shirts','T-Shirts','Jeans & Trousers'].map(c=>(
          <button key={c} className={`whitespace-nowrap px-3 py-1.5 text-xs border ${c==='All Categories'?'bg-white text-black border-white':'bg-[#0F0F0F] border-[#1C1C1C] text-[#A1A1A1]'}`}>{c}</button>
        ))}
        <div className="ml-auto relative"><Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-[#A1A1A1]"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products" className="bg-[#0F0F0F] border border-[#1C1C1C] pl-8 pr-3 py-1.5 text-xs w-[200px] outline-none" /></div>
      </div>
      <div className="bg-[#0F0F0F] border border-[#1C1C1C] overflow-x-auto">
        <table className="w-full text-xs min-w-[700px]">
          <thead className="bg-[#141414] text-[#A1A1A1]"><tr><th className="text-left p-3">Product</th><th className="text-left">SKU</th><th className="text-left">Category</th><th className="text-left">Price</th><th className="text-left">Stock</th><th className="text-left">Flags</th><th className="text-left">Actions</th></tr></thead>
          <tbody>
            {PRODUCTS.filter(p=>!q || p.name.toLowerCase().includes(q.toLowerCase())).map(p=>(
              <tr key={p.id} className="border-t border-[#1C1C1C]">
                <td className="p-3 flex items-center gap-2"><img src={p.image} className="w-8 h-8 object-cover"/><span>{p.name}</span></td>
                <td>{p.sku}</td><td>{p.category}</td><td>₹{p.price.toLocaleString()}</td><td>{p.stock}</td>
                <td><span className="text-[11px] bg-[#C6A66B]/20 text-[#C6A66B] px-1.5 py-0.5">{p.flags.join(' · ') || 'Visible'}</span></td>
                <td className="flex gap-1 p-3"><button onClick={()=>onEdit(p)} className="bg-white text-black px-2 py-1 text-[11px]">Edit</button><button className="bg-[#1C1C1C] border border-[#292929] px-2 py-1 text-[11px]">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AdminAddProduct({editing, onBack, onSave}:{editing:Product|null, onBack:()=>void, onSave:()=>void}){
  return (
    <div>
      <button onClick={onBack} className="text-xs text-[#A1A1A1] flex items-center gap-1 mb-4"><ChevronRight className="w-4 h-4 rotate-180"/> Products</button>
      <div className="flex justify-between items-center mb-4"><h1 className="bebas text-[24px]">ADD / EDIT PRODUCT</h1><button onClick={onSave} className="bg-[#C6A66B] text-black px-4 py-2 text-xs font-semibold">Save Product</button></div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
            <h3 className="text-xs tracking-[0.15em] mb-3">PRODUCT INFORMATION</h3>
            <div className="space-y-3">
              <div><label className="text-[11px] text-[#A1A1A1]">Product Name</label><input defaultValue={editing?.name||''} placeholder="e.g. Textured Charcoal Overshirt" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm outline-none" /></div>
              <div><label className="text-[11px] text-[#A1A1A1]">Description</label><textarea defaultValue={editing?.description||'Structured heavyweight brushed-twill overshirt with dual chest flap pockets.'} rows={3} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm outline-none" /></div>
              <div className="grid grid-cols-4 gap-2">
                {['Casual Wear','Shirts','T-Shirts','Jeans & Trousers'].map(c=>(
                  <button key={c} className={`py-2 text-xs border ${editing?.category===c?'bg-white text-black border-white':'bg-[#141414] border-[#292929] text-[#A1A1A1]'}`}>{c}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[11px] text-[#A1A1A1]">Selling Price (INR)</label><input defaultValue={editing?.price||''} placeholder="2499" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
                <div><label className="text-[11px] text-[#A1A1A1]">Original Price (INR)</label><input defaultValue={editing?.originalPrice||''} placeholder="2999" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
              </div>
            </div>
          </div>
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
            <h3 className="text-xs tracking-[0.15em] mb-3">VARIANTS & INVENTORY</h3>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-[11px] text-[#A1A1A1]">SKU</label><input defaultValue={editing?.sku||'FL-OS-014'} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
              <div><label className="text-[11px] text-[#A1A1A1]">Total Stock Quantity</label><input defaultValue={editing?.stock||18} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
            </div>
            <div className="flex gap-2 mt-3">
              {['S','M','L','XL'].map(s=>(
                <div key={s} className="flex-1 bg-[#141414] border border-[#292929] p-2 text-center"><div className="text-xs">{s}</div><input defaultValue={s==='L'?2: s==='M'?8:4} className="w-full mt-1 bg-[#0F0F0F] border border-[#1C1C1C] px-2 py-1 text-xs text-center" /></div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
            <h3 className="text-xs tracking-[0.15em] mb-3">PRODUCT MEDIA</h3>
            <div className="border-2 border-dashed border-[#292929] bg-[#141414] p-6 text-center">
              <div className="w-10 h-10 bg-[#1C1C1C] flex items-center justify-center mx-auto"><Plus className="w-5 h-5 text-[#A1A1A1]"/></div>
              <div className="text-xs text-[#A1A1A1] mt-2">Upload product angles or 3D GLB model</div>
              <div className="text-[11px] text-[#666] mt-1">JPG, PNG, GLB up to 20MB</div>
            </div>
            {editing && <img src={editing.image} className="w-full h-32 object-cover mt-3 border border-[#1C1C1C]" />}
          </div>
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
            <h3 className="text-xs tracking-[0.15em] mb-3">VISIBILITY & STATUS</h3>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" defaultChecked className="accent-[#C6A66B]"/> Product Visible</label>
            <label className="flex items-center gap-2 text-xs mt-2"><input type="checkbox" defaultChecked className="accent-[#C6A66B]"/> Featured Product</label>
            <label className="flex items-center gap-2 text-xs mt-2"><input type="checkbox" defaultChecked className="accent-[#C6A66B]"/> New Arrival Status</label>
          </div>
        </div>
      </div>
    </div>
  )
}

function AdminInventory(){
  return (
    <div>
      <h1 className="bebas text-[24px] tracking-wide">INVENTORY MANAGEMENT</h1>
      <p className="text-xs text-[#A1A1A1]">Real-Time Stock Ledger</p>
      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-4"><div className="text-[11px] text-[#A1A1A1]">Overall Units</div><div className="text-xl font-bold">1,248</div></div>
        <div className="bg-amber-500/10 border border-amber-500/20 p-4"><div className="text-[11px] text-amber-400">Low-Stock Alerts</div><div className="text-xl font-bold text-amber-400">5 SKUs</div></div>
        <div className="bg-red-500/10 border border-red-500/20 p-4"><div className="text-[11px] text-red-400">Out of Stock</div><div className="text-xl font-bold text-red-400">2 SKUs</div></div>
      </div>
      <div className="bg-[#0F0F0F] border border-[#1C1C1C] mt-4 overflow-x-auto">
        <table className="w-full text-xs min-w-[700px]">
          <thead className="bg-[#141414] text-[#A1A1A1]"><tr><th className="text-left p-3">Product</th><th>Colour</th><th>S</th><th>M</th><th>L</th><th>XL</th><th>Status</th><th>Adjust</th></tr></thead>
          <tbody>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">Textured Charcoal Overshirt</td><td className="text-center">Charcoal</td><td className="text-center">4</td><td className="text-center">8</td><td className="text-center text-amber-400 font-bold">2</td><td className="text-center">4</td><td className="text-center"><span className="bg-amber-500/20 text-amber-400 px-2 py-1">Low (L)</span></td><td className="text-center"><button className="bg-white text-black px-2 py-1">+/- Stock</button></td></tr>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">Mandarin Linen Shirt</td><td className="text-center">Warm Stone</td><td className="text-center">6</td><td className="text-center">9</td><td className="text-center">6</td><td className="text-center">3</td><td className="text-center"><span className="bg-emerald-500/20 text-emerald-400 px-2 py-1">Healthy</span></td><td className="text-center"><button className="bg-white text-black px-2 py-1">+/- Stock</button></td></tr>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">Tailored Pleated Trousers</td><td className="text-center">Obsidian</td><td className="text-center">0</td><td className="text-center">0</td><td className="text-center">0</td><td className="text-center">0</td><td className="text-center"><span className="bg-red-500/20 text-red-400 px-2 py-1">Out of Stock</span></td><td className="text-center"><button className="bg-[#C6A66B] text-black px-2 py-1">Restock</button></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AdminOrders({onDetail, filter, setFilter}:{onDetail:()=>void, filter:string, setFilter:(s:string)=>void}){
  return (
    <div>
      <h1 className="bebas text-[24px] tracking-wide">ORDER MANAGEMENT</h1>
      <div className="flex gap-2 mt-3 overflow-x-auto">
        {['All','Pending (14)','Confirmed','Processing','Shipped','Delivered','Cancelled'].map(s=>(
          <button key={s} onClick={()=>setFilter(s)} className={`whitespace-nowrap px-3 py-1.5 text-xs border ${filter===s?'bg-white text-black border-white':'bg-[#0F0F0F] border-[#1C1C1C] text-[#A1A1A1]'}`}>{s}</button>
        ))}
      </div>
      <div className="bg-[#0F0F0F] border border-[#1C1C1C] mt-4 overflow-x-auto">
        <table className="w-full text-xs min-w-[700px]">
          <thead className="bg-[#141414] text-[#A1A1A1]"><tr><th className="text-left p-3">Order ID</th><th className="text-left">Customer</th><th className="text-left">Payment</th><th className="text-left">Total</th><th className="text-left">Status</th><th className="text-left">Details</th></tr></thead>
          <tbody>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">#FL-2026-0843</td><td>Arjun Karthik</td><td>UPI · Paid</td><td>₹4,057</td><td><span className="bg-amber-500/20 text-amber-400 px-2 py-1">Confirmed</span></td><td><button onClick={onDetail} className="bg-white text-black px-2 py-1">Manage</button></td></tr>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">#FL-2026-0842</td><td>Praveen Raj</td><td>COD · Pending</td><td>₹2,499</td><td><span className="bg-blue-500/20 text-blue-400 px-2 py-1">Shipped</span></td><td><button onClick={onDetail} className="bg-white text-black px-2 py-1">Manage</button></td></tr>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">#FL-2026-0841</td><td>Vignesh S.</td><td>Online · Paid</td><td>₹1,899</td><td><span className="bg-emerald-500/20 text-emerald-400 px-2 py-1">Delivered</span></td><td><button onClick={onDetail} className="bg-white text-black px-2 py-1">Manage</button></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
function AdminOrderDetail({onBack}:{onBack:()=>void}){
  return (
    <div>
      <button onClick={onBack} className="text-xs text-[#A1A1A1] flex items-center gap-1 mb-4"><ChevronRight className="w-4 h-4 rotate-180"/> Orders</button>
      <div className="flex justify-between items-center"><h1 className="bebas text-[24px]">ORDER #FL-2026-0843</h1><span className="bg-amber-500/20 text-amber-400 px-3 py-1 text-xs">Confirmed</span></div>
      <div className="flex gap-2 mt-3">
        {['Confirmed','Processing','Shipped','Delivered','Cancelled'].map(s=>(
          <button key={s} className={`px-3 py-1.5 text-xs border ${s==='Confirmed'?'bg-[#C6A66B] text-black border-[#C6A66B]':'bg-[#0F0F0F] border-[#1C1C1C] text-[#A1A1A1]'}`}>{s}</button>
        ))}
        <button className="ml-auto bg-white text-black px-4 py-1.5 text-xs">Update Status</button>
      </div>
      <div className="grid lg:grid-cols-3 gap-4 mt-4">
        <div className="lg:col-span-2 bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-xs tracking-[0.15em] mb-3">ORDERED ITEMS</h3>
          <div className="space-y-2">
            <div className="flex justify-between bg-[#141414] border border-[#1C1C1C] p-3"><span className="text-xs">Textured Charcoal Overshirt · Size M · Charcoal · Qty 1</span><span className="text-xs font-semibold">₹2,499</span></div>
            <div className="flex justify-between bg-[#141414] border border-[#1C1C1C] p-3"><span className="text-xs">Mandarin Linen Shirt · Size L · Stone · Qty 1</span><span className="text-xs font-semibold">₹1,899</span></div>
            <div className="flex justify-between font-bold border-t border-[#1C1C1C] pt-3 text-sm"><span>Total Amount</span><span>₹4,057</span></div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5"><h3 className="text-xs tracking-[0.15em] mb-2">CUSTOMER DETAILS</h3><div className="text-xs leading-relaxed">Arjun Karthik<br/>+91 98421 00412<br/>14, Main Bazaar Road, Sendurai, Tamil Nadu 621714</div></div>
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5"><h3 className="text-xs tracking-[0.15em] mb-2">PAYMENT STATUS</h3><div className="text-xs">Paid via UPI<br/><span className="text-[#A1A1A1]">Ref: UPI-88492014</span></div></div>
        </div>
      </div>
    </div>
  )
}
function AdminCustomers(){
  return (
    <div>
      <h1 className="bebas text-[24px] tracking-wide">CUSTOMER MANAGEMENT</h1>
      <div className="bg-[#0F0F0F] border border-[#1C1C1C] mt-4 overflow-x-auto">
        <table className="w-full text-xs min-w-[700px]">
          <thead className="bg-[#141414] text-[#A1A1A1]"><tr><th className="text-left p-3">Customer</th><th className="text-left">Contact</th><th className="text-left">Location</th><th className="text-left">Orders</th><th className="text-left">Total Purchases</th><th className="text-left">Last Activity</th></tr></thead>
          <tbody>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">Arjun Karthik</td><td>+91 98421 00412</td><td>Sendurai</td><td>6</td><td>₹14,820</td><td>Today</td></tr>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">Praveen Raj</td><td>+91 97890 11204</td><td>Ariyalur</td><td>3</td><td>₹7,290</td><td>2 days ago</td></tr>
            <tr className="border-t border-[#1C1C1C]"><td className="p-3">Vignesh S.</td><td>+91 94431 88712</td><td>Sendurai</td><td>2</td><td>₹4,198</td><td>5 days ago</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
function AdminCategories(){
  return (
    <div>
      <div className="flex justify-between items-center"><h1 className="bebas text-[24px] tracking-wide">CATEGORY MANAGEMENT</h1><button className="bg-[#C6A66B] text-black px-4 py-2 text-xs font-semibold flex items-center gap-1"><Plus className="w-4 h-4"/> Create Category</button></div>
      <div className="grid md:grid-cols-2 gap-4 mt-4">
        {[
          {n:'Casual Wear', c:14},{n:'Shirts',c:18},{n:'T-Shirts',c:12},{n:'Jeans & Trousers',c:16},
        ].map(cat=>(
          <div key={cat.n} className="bg-[#0F0F0F] border border-[#1C1C1C] p-5 flex justify-between items-center">
            <div><div className="text-sm font-semibold">{cat.n}</div><div className="text-xs text-[#A1A1A1]">Visible · {cat.c} Products</div></div>
            <div className="flex gap-1"><button className="bg-white text-black px-3 py-1 text-xs">Edit</button><button className="bg-[#1C1C1C] border border-[#292929] px-3 py-1 text-xs">Delete</button></div>
          </div>
        ))}
      </div>
    </div>
  )
}
function AdminOffers(){
  const [audienceMode, setAudienceMode] = useState<'all'|'top'|'manual'>('all')
  const [topN, setTopN] = useState<5|10>(5)
  const [period, setPeriod] = useState<'weekly'|'monthly'>('monthly')
  const [manualIds, setManualIds] = useState<string[]>([])
  const [sentToast, setSentToast] = useState<string|null>(null)
  const [couponCode, setCouponCode] = useState('VIPGOLD10')

  const mockCustomers = [
    { id:'c1', name:'Arjun Karthik', phone:'+91 98421 00412', loc:'Sendurai', weekly: 8450, monthly: 24820, orders:6, avatar:'AK' },
    { id:'c2', name:'Praveen Raj', phone:'+91 97890 11204', loc:'Ariyalur', weekly: 7290, monthly: 18290, orders:4, avatar:'PR' },
    { id:'c3', name:'Vignesh S.', phone:'+91 94431 88712', loc:'Sendurai', weekly: 4198, monthly: 14198, orders:3, avatar:'VS' },
    { id:'c4', name:'Karthik M.', phone:'+91 90031 22451', loc:'Jayankondam', weekly: 6200, monthly: 16500, orders:5, avatar:'KM' },
    { id:'c5', name:'Suresh Kumar', phone:'+91 99441 77890', loc:'Sendurai', weekly: 5100, monthly: 13200, orders:3, avatar:'SK' },
    { id:'c6', name:'Anand R.', phone:'+91 95661 33210', loc:'Ariyalur', weekly: 3800, monthly: 11800, orders:2, avatar:'AR' },
    { id:'c7', name:'Vikram D.', phone:'+91 91500 44567', loc:'Sendurai', weekly: 2900, monthly: 9700, orders:2, avatar:'VD' },
    { id:'c8', name:'Manoj T.', phone:'+91 90940 55678', loc:'Tittakudi', weekly: 2100, monthly: 8200, orders:1, avatar:'MT' },
    { id:'c9', name:'Ramesh P.', phone:'+91 98430 66789', loc:'Sendurai', weekly: 1850, monthly: 7400, orders:1, avatar:'RP' },
    { id:'c10', name:'Hari Krish', phone:'+91 97900 77890', loc:'Ariyalur', weekly: 1200, monthly: 5600, orders:1, avatar:'HK' },
  ]
  const sorted = [...mockCustomers].sort((a,b)=> period==='weekly' ? b.weekly - a.weekly : b.monthly - a.monthly)
  const topCustomers = sorted.slice(0, topN)
  const selectedCount = audienceMode==='all' ? mockCustomers.length : audienceMode==='top' ? topCustomers.length : manualIds.length
  const selectedCustomers = audienceMode==='all' ? mockCustomers : audienceMode==='top' ? topCustomers : mockCustomers.filter(c=> manualIds.includes(c.id))

  const toggleManual = (id:string)=> setManualIds(prev=> prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id])

  const handleSend = ()=>{
    if(selectedCount===0) return
    setSentToast(`Offer "${couponCode}" sent to ${selectedCount} customer${selectedCount>1?'s':''} via WhatsApp & SMS`)
    setTimeout(()=> setSentToast(null), 3000)
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3"><h1 className="bebas text-[24px] tracking-wide">OFFERS & DISCOUNTS</h1><button className="bg-[#C6A66B] text-black px-4 py-2 text-xs font-semibold">+ Create Coupon</button></div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-xs tracking-[0.15em] mb-3">NEW DISCOUNT CODE</h3>
          <div className="space-y-3">
            <div><label className="text-[11px] text-[#A1A1A1]">Coupon Code</label><input value={couponCode} onChange={e=>setCouponCode(e.target.value)} placeholder="FIRST10" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm outline-none focus:border-[#C6A66B]" /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="text-[11px] text-[#A1A1A1]">Type</label><select className="w-full mt-1 bg-[#141414] border border-[#292929] px-2 py-2 text-xs outline-none"><option>Percentage (%)</option><option>Fixed (₹)</option></select></div>
              <div><label className="text-[11px] text-[#A1A1A1]">Value</label><input placeholder="10" defaultValue="10" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm outline-none" /></div>
              <div><label className="text-[11px] text-[#A1A1A1]">Valid Until</label><input type="date" defaultValue="2026-12-31" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm outline-none" /></div>
            </div>

            {/* TARGET AUDIENCE */}
            <div className="border border-[#C6A66B]/20 bg-[#C6A66B]/5 p-3 mt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] tracking-[0.14em] text-[#C6A66B] font-semibold">TARGET AUDIENCE</label>
                <span className="text-[10px] bg-[#C6A66B] text-black px-2 py-0.5 font-bold">{selectedCount} SELECTED</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 mt-3">
                {[
                  {k:'all' as const, l:'All Customers', d:`${mockCustomers.length} users`},
                  {k:'top' as const, l:'Top Spenders', d:'Auto-ranked'},
                  {k:'manual' as const, l:'Manual Pick', d:'Choose users'},
                ].map(o=>(
                  <button key={o.k} onClick={()=>setAudienceMode(o.k)} className={`p-2.5 border text-left transition-colors ${audienceMode===o.k?'bg-white text-black border-white':'bg-[#141414] border-[#292929] text-[#A1A1A1] hover:border-white/20'}`}>
                    <div className="text-xs font-semibold leading-none">{o.l}</div>
                    <div className="text-[10px] mt-1 opacity-70">{o.d}</div>
                  </button>
                ))}
              </div>

              {audienceMode==='top' && (
                <div className="mt-3 bg-[#141414] border border-[#1C1C1C] p-3">
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="text-[10px] tracking-[0.12em] text-[#A1A1A1]">PERIOD</label>
                      <div className="flex gap-1 mt-1">
                        <button onClick={()=>setPeriod('weekly')} className={`flex-1 py-1.5 text-xs border ${period==='weekly'?'bg-[#C6A66B] text-black border-[#C6A66B] font-semibold':'bg-[#0F0F0F] border-[#292929] text-[#A1A1A1]'}`}>Weekly</button>
                        <button onClick={()=>setPeriod('monthly')} className={`flex-1 py-1.5 text-xs border ${period==='monthly'?'bg-[#C6A66B] text-black border-[#C6A66B] font-semibold':'bg-[#0F0F0F] border-[#292929] text-[#A1A1A1]'}`}>Monthly</button>
                      </div>
                    </div>
                    <div className="flex-1">
                      <label className="text-[10px] tracking-[0.12em] text-[#A1A1A1]">TOP N</label>
                      <div className="flex gap-1 mt-1">
                        <button onClick={()=>setTopN(5)} className={`flex-1 py-1.5 text-xs border ${topN===5?'bg-white text-black border-white font-semibold':'bg-[#0F0F0F] border-[#292929] text-[#A1A1A1]'}`}>Top 5</button>
                        <button onClick={()=>setTopN(10)} className={`flex-1 py-1.5 text-xs border ${topN===10?'bg-white text-black border-white font-semibold':'bg-[#0F0F0F] border-[#292929] text-[#A1A1A1]'}`}>Top 10</button>
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#A1A1A1] mt-2">Auto-selects highest <span className="text-white font-medium">{period}</span> spenders — ranked by total purchases.</div>
                </div>
              )}

              {audienceMode==='manual' && (
                <div className="mt-3 text-[11px] text-[#A1A1A1]">Tap customers below to add/remove. <span className="text-white">{manualIds.length} selected</span> · <button onClick={()=>setManualIds(mockCustomers.map(c=>c.id))} className="text-[#C6A66B] underline">Select all</button> · <button onClick={()=>setManualIds([])} className="text-[#A1A1A1] underline">Clear</button></div>
              )}
            </div>

            <button onClick={handleSend} disabled={selectedCount===0} className="w-full bg-[#C6A66B] text-black py-2.5 text-xs font-semibold hover:bg-[#E4C284] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              <Gift className="w-3.5 h-3.5"/> Send Offer to {selectedCount} {selectedCount===1?'Person':'People'}
            </button>
            {sentToast && <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-3 py-2 text-center">{sentToast}</div>}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs tracking-[0.15em]">TARGETED RECIPIENTS</h3>
              <span className="text-[11px] bg-[#141414] border border-[#292929] px-2 py-1 text-[#A1A1A1]">{audienceMode==='all'?'All': audienceMode==='top'?`Top ${topN} · ${period}`:'Manual'} · {selectedCount} users</span>
            </div>

            <div className="max-h-[280px] overflow-y-auto space-y-1.5 pr-1">
              {(audienceMode==='all' ? mockCustomers : audienceMode==='top' ? topCustomers : mockCustomers).map((c, idx)=>{
                const isSelected = audienceMode!=='manual' || manualIds.includes(c.id)
                const rank = audienceMode==='top' ? idx+1 : null
                return (
                  <div key={c.id} onClick={()=> audienceMode==='manual' && toggleManual(c.id)} className={`flex items-center gap-3 p-2.5 border cursor-pointer transition-colors ${isSelected ? 'bg-[#141414] border-[#C6A66B]/30' : 'bg-[#0F0F0F] border-[#1C1C1C] opacity-60'} ${audienceMode==='manual'?'hover:border-[#292929]':''}`}>
                    {audienceMode==='manual' ? (
                      <div className={`w-4 h-4 border flex items-center justify-center shrink-0 ${isSelected?'bg-[#C6A66B] border-[#C6A66B] text-black':'bg-transparent border-[#292929]'}`}>{isSelected && '✓'}</div>
                    ) : rank ? (
                      <div className={`w-6 h-6 flex items-center justify-center text-[11px] font-bold shrink-0 ${rank<=3?'bg-[#C6A66B] text-black':'bg-[#1C1C1C] text-[#A1A1A1] border border-[#292929]'}`}>#{rank}</div>
                    ) : (
                      <div className="w-6 h-6 bg-[#1C1C1C] border border-[#292929] flex items-center justify-center text-[10px] font-bold text-[#A1A1A1]">{c.avatar}</div>
                    )}
                    <div className="w-8 h-8 bg-[#1C1C1C] border border-[#292929] flex items-center justify-center text-[11px] font-bold shrink-0">{c.avatar}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium leading-none truncate">{c.name}</div>
                      <div className="text-[11px] text-[#A1A1A1] truncate">{c.phone} · {c.loc}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-semibold">₹{(period==='weekly'?c.weekly:c.monthly).toLocaleString()}</div>
                      <div className="text-[10px] text-[#A1A1A1]">{period==='weekly'?'this week':'this month'} · {c.orders} orders</div>
                    </div>
                  </div>
                )
              })}
            </div>

            {audienceMode!=='all' && (
              <div className="mt-3 bg-[#C6A66B]/10 border border-[#C6A66B]/20 p-2.5 flex items-start gap-2">
                <span className="text-[#C6A66B] mt-0.5">✦</span>
                <div className="text-[11px] leading-relaxed text-[#E4C284]">
                  <span className="font-semibold">Preview:</span> {selectedCustomers.map(c=>c.name.split(' ')[0]).join(', ')} will receive <span className="bg-[#C6A66B] text-black px-1 font-bold">{couponCode}</span> via WhatsApp + SMS. High-value customers first.
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
            <h3 className="text-xs tracking-[0.15em] mb-3">ACTIVE COUPONS & BANNERS</h3>
            <div className="space-y-3">
              <div className="bg-[#141414] border border-[#1C1C1C] p-3 flex justify-between items-center"><div><div className="text-xs font-semibold">FIRST10 · 10% Off</div><div className="text-[11px] text-[#A1A1A1]">Valid until 31 Dec 2026 · 48 Redemptions · All users</div></div><span className="bg-emerald-500/20 text-emerald-400 px-2 py-1 text-[11px]">Active</span></div>
              <div className="bg-[#141414] border border-[#1C1C1C] p-3 flex justify-between items-center"><div><div className="text-xs font-semibold">VIPGOLD10 · 15% Off</div><div className="text-[11px] text-[#A1A1A1]">Top 5 Monthly · 12 Redemptions · Targeted</div></div><span className="bg-[#C6A66B]/20 text-[#C6A66B] px-2 py-1 text-[11px]">Targeted</span></div>
              <div className="bg-[#141414] border border-[#1C1C1C] p-3 flex justify-between items-center"><div><div className="text-xs font-semibold">SENDURAI500 · ₹500 Off</div><div className="text-[11px] text-[#A1A1A1]">Orders above ₹3,500 · 19 Redemptions · Scheduled</div></div><span className="bg-amber-500/20 text-amber-400 px-2 py-1 text-[11px]">Scheduled</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
function AdminAnalytics(){
  const exportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Daily Sales', 'INR 18450'],
      ['Weekly Sales', 'INR 114200'],
      ['Monthly Revenue', 'INR 482900'],
      ['Annual Revenue', 'INR 5240000'],
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'firstlook-analytics-report.csv'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div>
      <div className="flex justify-between items-center"><h1 className="bebas text-[24px] tracking-wide">ANALYTICS & REPORTS</h1><button onClick={exportCsv} className="border border-[#292929] px-4 py-2 text-xs hover:bg-white hover:text-black transition-colors">Export CSV Report</button></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        {[
          {l:'Daily Sales',v:'₹18,450'},{l:'Weekly Sales',v:'₹1,14,200'},{l:'Monthly Revenue',v:'₹4,82,900'},{l:'Annual Revenue',v:'₹52,40,000'},
        ].map(c=>(
          <div key={c.l} className="bg-[#0F0F0F] border border-[#1C1C1C] p-4"><div className="text-[11px] text-[#A1A1A1]">{c.l}</div><div className="text-lg font-bold mt-1">{c.v}</div></div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-xs tracking-[0.15em] mb-4">CATEGORY PERFORMANCE</h3>
          {[
            {n:'Shirts',v:38},{n:'Casual Wear',v:30},{n:'Jeans & Trousers',v:20},{n:'T-Shirts',v:12},
          ].map(c=>(
            <div key={c.n} className="flex items-center gap-3 mb-3"><span className="text-xs w-[120px]">{c.n}</span><div className="flex-1 h-2 bg-[#1C1C1C]"><div className="h-full bg-[#C6A66B]" style={{width:c.v+'%'}}/></div><span className="text-xs text-[#A1A1A1]">{c.v}%</span></div>
          ))}
        </div>
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-xs tracking-[0.15em] mb-4">CUSTOMER GROWTH & ORDER STATS</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#141414] border border-[#1C1C1C] p-4 text-center"><div className="text-2xl font-bold">41%</div><div className="text-xs text-[#A1A1A1]">Repeat Rate</div></div>
            <div className="bg-[#141414] border border-[#1C1C1C] p-4 text-center"><div className="text-2xl font-bold">₹2,140</div><div className="text-xs text-[#A1A1A1]">Avg. Order Value</div></div>
          </div>
          <div className="mt-4 h-20 flex items-end gap-1">
            {[20,35,28,45,38,50,42].map((h,i)=><div key={i} className="flex-1 bg-[#C6A66B]/60" style={{height:h*2}}/>)}
          </div>
        </div>
      </div>
    </div>
  )
}
function AdminSettings(){
  return (
    <div>
      <div className="flex justify-between items-center"><h1 className="bebas text-[24px] tracking-wide">STORE SETTINGS</h1><button className="bg-[#C6A66B] text-black px-4 py-2 text-xs font-semibold">Save Changes</button></div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-xs tracking-[0.15em] mb-3">BRAND & CONTACT</h3>
          <div className="space-y-3">
            <div><label className="text-[11px] text-[#A1A1A1]">Store Name</label><input defaultValue="First Look Menswear" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-[11px] text-[#A1A1A1]">Contact Number</label><input defaultValue="+91 XXXXX XXXXX" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
              <div><label className="text-[11px] text-[#A1A1A1]">WhatsApp Number</label><input defaultValue="+91 XXXXX XXXXX" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
            </div>
            <div><label className="text-[11px] text-[#A1A1A1]">Store Address</label><textarea defaultValue="Sendurai, Ariyalur District, Tamil Nadu, India" rows={2} className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] text-[#A1A1A1]">Opening Hours</label><input defaultValue="10:00 AM - 9:00 PM" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
          </div>
        </div>
        <div className="bg-[#0F0F0F] border border-[#1C1C1C] p-5">
          <h3 className="text-xs tracking-[0.15em] mb-3">SOCIAL & DELIVERY SETTINGS</h3>
          <div className="space-y-3">
            <div><label className="text-[11px] text-[#A1A1A1]">Instagram URL</label><input defaultValue="https://instagram.com/firstlookmenswear" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-[11px] text-[#A1A1A1]">Standard Delivery (INR)</label><input defaultValue="99" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
              <div><label className="text-[11px] text-[#A1A1A1]">Free Shipping Above (INR)</label><input defaultValue="3500" className="w-full mt-1 bg-[#141414] border border-[#292929] px-3 py-2 text-sm" /></div>
            </div>
            <label className="flex items-center gap-2 text-xs mt-2"><input type="checkbox" defaultChecked className="accent-[#C6A66B]"/> Enable Cash on Delivery (COD)</label>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" defaultChecked className="accent-[#C6A66B]"/> Enable UPI / Online Payment</label>
          </div>
        </div>
      </div>
    </div>
  )
}
