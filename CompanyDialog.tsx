import { useEffect, useRef } from 'react';
import { ArrowUpRight, MapPin, X } from 'lucide-react';
import type { PublicLead } from './publicApi';
export default function CompanyDialog({lead,onClose}:{lead:PublicLead;onClose:()=>void}) {
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();return()=>dialog?.close();},[]);
 return <dialog ref={ref} className="company-dialog" aria-labelledby="company-title" onCancel={onClose}
  onClick={event=>{if(event.target===ref.current)onClose();}} data-lenis-prevent>
  <div className="company-dialog-heading"><span className="eyebrow">{lead.segment}</span><button type="button" onClick={onClose} aria-label="Fechar informações da empresa"><X size={20}/></button></div>
  <div className="company-monogram large">{lead.company.charAt(0)}</div>
  <h2 id="company-title">{lead.company}</h2>
  <p className="company-intro">{lead.company_summary}</p>
  <div className="company-info-grid"><section><h3><MapPin size={16}/>Cidade</h3><p>{lead.city}</p></section></div>
  <div className="company-contact-grid"><a href={lead.website} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={19}/><span>Site oficial<strong>Visitar site da empresa</strong></span><ArrowUpRight size={15}/></a></div>
  <p className="fine-print">Exemplo de demonstração. Não há vínculo nem parceria com a empresa. Confira os contatos no site dela.</p>
 </dialog>;
}
