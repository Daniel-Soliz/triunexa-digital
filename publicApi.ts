// Catálogo de demonstração com dados fixos. Não usa banco de dados.
export interface PublicLead {
 id: string; company: string; segment: string; city: string; website: string; company_summary: string;
}
export const BUSINESS_SECTORS = ['Estética','Cabeleireiros','Barbearias','Advocacia','Odontologia','Academias','Pet shops','Restaurantes','Contabilidade','Oficinas'];
const c=(company:string,segment:string,website:string,company_summary:string,city='São Paulo'):PublicLead=>({id:company,company,segment,city,website,company_summary});
export const COMPANIES: PublicLead[] = [
 c('Espaçolaser','Estética','https://www.espacolaser.com.br/','Rede de depilação a laser.'),
 c('Onodera Estética','Estética','https://www.onodera.com.br/','Rede de clínicas de estética facial e corporal.'),
 c('Jacques Janine','Cabeleireiros','https://www.jacquesjanine.com.br/','Rede de salões de beleza.'),
 c('Soho Hair','Cabeleireiros','https://www.sohohair.com.br/','Rede de salões e formação de cabeleireiros.'),
 c('Barbearia Corleone','Barbearias','https://www.barbeariacorleone.com.br/','Rede de barbearias em São Paulo.'),
 c('Mattos Filho','Advocacia','https://www.mattosfilho.com.br/','Escritório de advocacia.'),
 c('Pinheiro Neto Advogados','Advocacia','https://www.pinheironeto.com.br/','Escritório de advocacia.'),
 c('Sorridents','Odontologia','https://www.sorridents.com.br/','Rede de clínicas odontológicas.'),
 c('OdontoCompany','Odontologia','https://www.odontocompany.com/','Rede de clínicas odontológicas.'),
 c('Smart Fit','Academias','https://www.smartfit.com.br/','Rede de academias.'),
 c('Bluefit','Academias','https://www.bluefit.com.br/','Rede de academias.'),
 c('Petz','Pet shops','https://www.petz.com.br/','Produtos e serviços para animais de estimação.'),
 c('Cobasi','Pet shops','https://www.cobasi.com.br/','Produtos e serviços para animais de estimação.'),
 c('Coco Bambu','Restaurantes','https://www.cocobambu.com/','Rede de restaurantes com frutos do mar.'),
 c('Outback Steakhouse','Restaurantes','https://www.outback.com.br/','Rede de restaurantes de carnes.'),
 c('Contabilizei','Contabilidade','https://www.contabilizei.com.br/','Contabilidade online.'),
 c('Agilize','Contabilidade','https://agilize.com.br/','Contabilidade online.','Salvador'),
 c('DPaschoal','Oficinas','https://www.dpaschoal.com.br/','Centro automotivo e pneus.','Campinas'),
 c('Porto Serviço','Oficinas','https://www.portoseguro.com.br/centros-automotivos-porto-seguro/servicos-para-o-carro','Rede de centros automotivos.'),
];
