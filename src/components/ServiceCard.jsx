import { Clock3, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/Language';
import { localizedService } from '../i18n/serviceLocales';

export default function ServiceCard({ item, onChoose }) {
  const { t, lang } = useLanguage();
  const copy = localizedService(item, lang);

  return (
    <article className="serviceCard">
      <span className="number">{item.number}</span>
      <h3>{copy.name}</h3>
      <p>{copy.description}</p>
      <div className="serviceMeta">
        <span><Clock3 size={14} /> {item.duration} min</span>
        <strong>{item.price} <small>€</small></strong>
      </div>
      {onChoose && (
        <button className="cardLink" onClick={() => onChoose(item.id)}>
          {t.servicesPage.choose} <ArrowUpRight size={14} />
        </button>
      )}
    </article>
  );
}
