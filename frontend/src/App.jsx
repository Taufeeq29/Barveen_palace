import {Component,useEffect} from 'react';import {Routes,Route,useLocation} from 'react-router-dom';
import {Navbar,Footer,CartDrawer,OrderNotificationBar} from './components.jsx';import {Home,About,Products,Contact,Login,Checkout,Admin,TrackOrders} from './pages.jsx';
import {preloadImages} from './data.js';

class RouteErrorBoundary extends Component{
  constructor(p){super(p);this.state={err:false}}
  static getDerivedStateFromError(){return {err:true}}
  componentDidUpdate(prev){if(this.state.err&&prev.resetKey!==this.props.resetKey)this.setState({err:false})}
  render(){
    if(this.state.err){
      return <div className="wrap py-20 text-center"><h1 className="h2">Something went wrong</h1><p className="mt-3 text-charcoal/70">Please try navigating again or reloading the page.</p><button className="btn-gold mt-6" onClick={()=>window.location.reload()}>Reload Page</button></div>;
    }
    return this.props.children;
  }
}

export default function App(){
  const {pathname}=useLocation();
  useEffect(()=>{window.scrollTo({top:0,left:0,behavior:'auto'})},[pathname]);
  useEffect(()=>{
    const id=window.requestIdleCallback?window.requestIdleCallback(preloadImages,{timeout:1500}):setTimeout(preloadImages,600);
    return ()=>{window.cancelIdleCallback?window.cancelIdleCallback(id):clearTimeout(id)};
  },[]);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar/>
      <OrderNotificationBar/>
      <main className="flex-1">
        <RouteErrorBoundary resetKey={pathname}>
          <div key={pathname} className="animate-page-in">
            <Routes>
              <Route path="/" element={<Home/>}/>
              <Route path="/about" element={<About/>}/>
              <Route path="/products" element={<Products/>}/>
              <Route path="/contact" element={<Contact/>}/>
              <Route path="/login" element={<Login/>}/>
              <Route path="/checkout" element={<Checkout/>}/>
              <Route path="/track" element={<TrackOrders/>}/>
              <Route path="/admin" element={<Admin/>}/>
              <Route path="*" element={<Home/>}/>
            </Routes>
          </div>
        </RouteErrorBoundary>
      </main>
      <Footer/>
      <CartDrawer/>
    </div>
  );
}
