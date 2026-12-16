import React from 'react';
type Props={children:React.ReactNode};
type State={failed:boolean};
export class PublicDemoErrorBoundary extends React.Component<Props,State>{
  state:State={failed:false};
  static getDerivedStateFromError():State{return {failed:true};}
  componentDidCatch(error:Error,info:React.ErrorInfo){
    // No patient information or payloads are collected from the public demo.
    console.error('[PublicDemo] Unexpected rendering failure',error,info.componentStack);
  }
  render(){
    if(!this.state.failed)return this.props.children;
    return <main role="alert" style={{minHeight:'100vh',padding:'8vh 24px',background:'#f8fafc',fontFamily:'Arial,sans-serif',color:'#0f172a'}}>
      <div style={{maxWidth:600,margin:'auto',background:'white',border:'1px solid #d1d5db',borderRadius:16,padding:28}}>
        <p style={{color:'#047857',fontWeight:700}}>TOTAG IT SERVICES</p>
        <h1 style={{fontSize:28}}>The eHospital demonstration could not load</h1>
        <p>The application encountered a display problem. No hospital patient records are involved in this fictional-data demonstration.</p>
        <button type="button" onClick={()=>window.location.reload()} style={{background:'#065f46',color:'white',padding:'12px 18px',border:0,borderRadius:8,fontWeight:700,cursor:'pointer'}}>Reload demonstration</button>
        <p style={{marginTop:18,fontSize:14}}>If the error continues, email info@totaggroup.com.</p>
      </div>
    </main>;
  }
}
