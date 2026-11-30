import { Clock3, ArrowUpRight } from 'lucide-react';\nimport {useLanguage} from '../i18n/Language';
export default function ServiceCard({ item, onChoose }) {\nconst {t}=useLanguage();
return <article className="serviceCard"><span className="number">{item.number}</span><h3>{item.name}</h3><p>{item.description}</p><div className="serviceMeta"><span><Clock3 size={14}/> {item.duration} min</span><strong>{item.price} <small>€</small></strong></div>{onChoose&&<button className="cardLink" onClick={()=>onChoose(item.id)}>{t.servicesPage.choose} <ArrowUpRight size={14}/></button>}</article>;
}