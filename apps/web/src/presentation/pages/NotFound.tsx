import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageHeading from '../components/PageHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { Glass } from '../glass/Glass';

export default function NotFound() {
  const { t } = useTranslation();
  usePageMeta(t('notFound.title'));
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 text-center">
      <PageHeading title={t('notFound.title')} intro={t('notFound.text')} />
      <Glass as={Link} to="/inicio" variant="tinted" interactive className="btn mt-4">
        {t('notFound.back')}
      </Glass>
    </div>
  );
}
