import { useEffect, useState } from 'react';
import { ArrowUpRight, Search, MapPin, Instagram, SlidersHorizontal } from 'lucide-react';
import { BUSINESS_SECTORS, COMPANIES, type PublicLead } from './publicApi';
import './public-platform.css';
import './cinematic.css';
import './onda-landing.css';
import './onda-experience.css';
import { useOndaExperience } from './OndaExperience';
import { OndaHeader, OndaHero, OndaIntroduction, OndaHowItWorks, OndaClosing } from './OndaLandingSections';
import { OndaBackdrop } from './OndaBackdrop';
import CompanyDialog from './CompanyDialog';
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function SocialLinks() {return <div className="social-links"><a href="https://wa.me/5511932240546" target="_blank" rel="noopener noreferrer" aria-label="Falar com Daniel no WhatsApp"><svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>WhatsApp<ArrowUpRight size={14}/></a><a href="https://www.instagram.com/dsdigital.tech/" target="_blank" rel="noopener noreferrer"><Instagram size={15}/>@dsdigital.tech<ArrowUpRight size={14}/></a><a href="https://www.instagram.com/danielsoliz.ds/" target="_blank" rel="noopener noreferrer"><Instagram size={15}/>@danielsoliz.ds<ArrowUpRight size={14}/></a></div>;}
function LeadCard({lead,onSelect}:{lead:PublicLead;onSelect:()=>void}) {
 return <article className="lead-card">
  <div className="card-top"><div className="company-monogram">{lead.company.slice(0,1)}</div><span className="segment-badge">{lead.segment}</span></div>
  <h3><button className="company-open" onClick={onSelect} aria-label={"Ver informações de "+lead.company}>{lead.company}</button></h3>
  <p className="location"><MapPin size={14}/>{lead.city}</p>
  <p className="summary">{lead.company_summary}</p>
  <button className="company-details-button" onClick={onSelect}>Ver informações<ArrowUpRight size={14}/></button>
 </article>;
}
export default function PublicPlatform() {
 const leads=COMPANIES;
 const [selectedCompany,setSelectedCompany]=useState<PublicLead|null>(null);
 const [menuOpen,setMenuOpen]=useState(false);
 const experience = useOndaExperience(true);
 const [query,setQuery]=useState(''),[segment,setSegment]=useState(''),[city,setCity]=useState(''),[page,setPage]=useState(1);
 useEffect(()=>setPage(1),[query,segment,city]);
 const filtered=leads.filter(l=>(!segment||l.segment===segment)&&(!city||l.city===city)&&normalize([l.company,l.segment,l.city].join(' ')).includes(normalize(query)));
 const cities=[...new Set(leads.map(l=>l.city))].sort();
 function searchFromHero(term:string) {
  setQuery(term);setSegment('');setCity('');
  location.hash='empresas';
  document.getElementById('empresas')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
 }
 return <div ref={experience.root} data-motion={experience.mode} className={"public-platform onda-view"}>
 <OndaBackdrop animated={experience.animated}/>
 <a className="onda-skip-link" href="#conteudo">Pular para o conteúdo</a>
 <div className="onda-page-progress" aria-hidden="true"/>
 <OndaHeader menuOpen={menuOpen} onToggleMenu={()=>setMenuOpen(open=>!open)} onCloseMenu={()=>setMenuOpen(false)} paused={experience.paused} reduced={experience.reduced} onToggleMotion={experience.toggleMotion}/>
 <main id="conteudo" tabIndex={-1}>
 <OndaHero count={leads.length} sectors={BUSINESS_SECTORS.length} onSearch={searchFromHero}/>
 <OndaIntroduction/>
 <section className="catalog" id="empresas"><div className="section-heading"><div><h2>Encontre sua próxima conexão<span className="heading-dot">.</span></h2></div><span className="result-total">{leads.length} empresas de exemplo</span></div><div className="sector-rail" aria-label="Áreas de atuação">{BUSINESS_SECTORS.map(s=><button key={s} className={segment===s?"active":""} aria-pressed={segment===s} onClick={()=>setSegment(segment===s?"":s)}>{s}<span>{leads.filter(l=>l.segment===s).length}</span></button>)}</div><div className="filter-bar"><label className="search-field"><Search size={19}/><input aria-label="Buscar empresas" placeholder="Buscar empresa, segmento ou cidade" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="filter-field"><SlidersHorizontal size={16}/><select aria-label="Segmento" value={segment} onChange={e=>setSegment(e.target.value)}><option value="">Todos os segmentos</option>{BUSINESS_SECTORS.map(s=><option key={s}>{s}</option>)}</select></label><label className="filter-field"><MapPin size={16}/><select aria-label="Cidade" value={city} onChange={e=>setCity(e.target.value)}><option value="">Todas as cidades</option>{cities.map(c=><option key={c}>{c}</option>)}</select></label></div>
 <div className="results-meta"><span>{filtered.length} {filtered.length===1?'conexão encontrada':'conexões encontradas'}</span>{(query||segment||city)?<button className="clear-filters" onClick={()=>{setQuery('');setSegment('');setCity('');}}>Limpar filtros ×</button>:<span>Escolha uma empresa. Comece uma conversa.</span>}</div>
 {filtered.length===0?<div className="empty-state"><h3>Nenhum resultado por aqui</h3><p>Tente outro termo ou explore todos os segmentos.</p><button className="secondary" onClick={()=>{setQuery('');setCity('');setSegment('');}}>Limpar filtros</button></div>:<><div className="leads-grid">{filtered.slice(0,page*12).map(l=><LeadCard key={l.id} lead={l} onSelect={()=>setSelectedCompany(l)}/>)}</div>{filtered.length>page*12&&<div className="load-more"><button className="secondary" onClick={()=>setPage(p=>p+1)}>Ver mais empresas</button></div>}</>}
 <p className="catalog-note">Projeto de demonstração. As empresas são exemplos reais, sem vínculo ou parceria com a TRIUNEXA. As marcas pertencem aos seus donos.</p></section>
 <OndaHowItWorks/>
 <OndaClosing/>
 <section className="creator" id="criador"><div className="creator-avatar">DS<span>↗</span></div><div className="creator-copy"><h2>Desenvolvido por Daniel Soliz.</h2><p>Tecnologia para aproximar pessoas e oportunidades. Acompanhe os próximos projetos.</p><SocialLinks/></div></section></main>
 <footer className="site-footer"><span>© {new Date().getFullYear()} TRIUNEXA DIGITAL <span className="footer-divider">/</span> Desenvolvido por Daniel Soliz</span></footer>
 {selectedCompany&&<CompanyDialog lead={selectedCompany} onClose={()=>setSelectedCompany(null)}/>}
 </div>;
}
