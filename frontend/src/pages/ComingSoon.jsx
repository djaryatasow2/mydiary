import { PageHeader, Card } from '../components/ui.jsx';

export default function ComingSoon({ title, icon: Icon, text }) {
  return (
    <>
      <PageHeader title={title} back="/" />
      <div className="px-5">
        <Card className="flex flex-col items-center gap-3 bg-lavender-tint py-10 text-center">
          <Icon size={40} className="text-secondary" />
          <p className="max-w-xs text-on-surface-variant">{text}</p>
        </Card>
      </div>
    </>
  );
}
