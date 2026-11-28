import { useState } from 'react';
import {
  BookOpen, Droplets, Hand, Heart, Info, MoonStar, Star,
} from 'lucide-react';
import { Card, Chip, PageHeader } from '../components/ui.jsx';
import {
  DAILY_ESSENTIALS,
  GOOD_CHARACTER,
  HADITHS,
  HALAL_HARAM,
  ISLAM_DISCLAIMER,
  PILLARS_FAITH,
  PILLARS_ISLAM,
  PRAYERS,
  TAYAMMUM_NOTES,
  TAYAMMUM_STEPS,
  WOMEN_FAQ,
  WOMEN_SECTIONS,
  WUDU_INVALIDATIONS,
  WUDU_NOTES,
  WUDU_STEPS,
} from '../islamContent.js';

const TABS = [
  { id: 'hadiths', label: 'Hadiths', icon: BookOpen },
  { id: 'ablutions', label: 'Ablutions', icon: Droplets },
  { id: 'tayammum', label: 'Tayammum', icon: Hand },
  { id: 'essentiels', label: 'Essentiels', icon: Star },
  { id: 'femme', label: 'Vie de la femme', icon: Heart },
];

function BulletList({ items }) {
  return (
    <ul className="mt-2 flex flex-col gap-2 text-sm leading-6 text-on-surface-variant">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SectionCard({ title, intro, children, tone = 'default' }) {
  return (
    <Card className={tone === 'lavender' ? 'bg-lavender-tint' : undefined}>
      <h2 className="font-display text-2xl font-bold text-primary">{title}</h2>
      {intro && <p className="mt-1 text-sm leading-6 text-on-surface-variant">{intro}</p>}
      {children}
    </Card>
  );
}

function HadithsTab() {
  return (
    <div className="flex flex-col gap-3">
      <SectionCard
        title="Hadiths essentiels"
        intro="Quelques paroles du Prophète ﷺ parmi les plus connues, avec une courte leçon pour le quotidien."
        tone="lavender"
      />

      {HADITHS.map((hadith, index) => (
        <Card key={hadith.id} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-primary-container px-2.5 py-1 text-xs font-bold text-on-primary-container">
              Hadith {index + 1}
            </span>
            <span className="text-[11px] font-semibold text-outline">{hadith.source}</span>
          </div>
          <p dir="rtl" className="font-arabic text-right text-[24px] leading-[2] text-primary">
            {hadith.arabic}
          </p>
          <p className="text-sm font-semibold leading-6 text-on-surface">{hadith.french}</p>
          <p className="rounded-lg bg-surface-container px-3 py-2 text-xs leading-5 text-on-surface-variant">
            <span className="font-bold text-secondary">À retenir : </span>
            {hadith.lesson}
          </p>
        </Card>
      ))}

      <p className="px-1 pb-2 text-center text-[11px] leading-4 text-on-surface-variant">
        Les références sont données à titre indicatif ; les numéros peuvent varier selon les éditions.
      </p>
    </div>
  );
}

function AblutionsTab() {
  return (
    <div className="flex flex-col gap-3">
      <SectionCard
        title="Les ablutions (wudu)"
        intro="La purification avant la prière. On utilise de l'eau pure, sans gaspillage, et l'eau doit atteindre la peau."
        tone="lavender"
      />

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Les étapes</h3>
        <ol className="mt-3 flex flex-col gap-3">
          {WUDU_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-on-primary-container">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-bold text-on-surface">{step.title}</p>
                <p className="text-sm leading-6 text-on-surface-variant">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">L'invocation après les ablutions</h3>
        <p dir="rtl" className="mt-2 font-arabic text-right text-[22px] leading-[2] text-on-surface">
          أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ
        </p>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          « J'atteste qu'il n'y a de divinité qu'Allah, Seul, sans associé, et que Muhammad est Son serviteur et Son messager. » (Muslim 234)
        </p>
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Ce qui annule les ablutions</h3>
        <BulletList items={WUDU_INVALIDATIONS} />
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Bon à savoir</h3>
        <BulletList items={WUDU_NOTES} />
      </Card>
    </div>
  );
}

function TayammumTab() {
  return (
    <div className="flex flex-col gap-3">
      <SectionCard
        title="Le tayammum"
        intro="Lorsque l'eau est absente ou dangereuse à utiliser, le tayammum permet de se purifier avec une surface propre : terre, sable ou pierre."
        tone="lavender"
      />

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Quand l'utiliser ?</h3>
        <BulletList
          items={[
            "Pas d'eau disponible après une recherche raisonnable.",
            "Eau présente mais dangereuse pour la santé (maladie, blessure, froid extrême).",
            "Voyage ou situation temporaire où l'eau n'est pas accessible.",
            "Après avoir consulté une personne qualifiée en cas de doute.",
          ]}
        />
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Les étapes</h3>
        <ol className="mt-3 flex flex-col gap-3">
          {TAYAMMUM_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-on-primary-container">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-bold text-on-surface">{step.title}</p>
                <p className="text-sm leading-6 text-on-surface-variant">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Bon à savoir</h3>
        <BulletList items={TAYAMMUM_NOTES} />
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Ce qui l'annule</h3>
        <BulletList
          items={[
            "Les mêmes choses que les ablutions (urine, selles, gaz, sommeil profond, etc.).",
            "Le retour de l'eau en quantité suffisante et sans danger.",
            "La possibilité d'utiliser l'eau pour la prière suivante, selon les écoles.",
          ]}
        />
      </Card>
    </div>
  );
}

function EssentialsTab() {
  return (
    <div className="flex flex-col gap-3">
      <SectionCard
        title="L'essentiel à connaître"
        intro="Les fondations de la foi et les repères du quotidien musulman, sans entrer dans les détails propres à chaque école."
        tone="lavender"
      />

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Les 5 piliers de l'Islam</h3>
        <ol className="mt-3 flex flex-col gap-3">
          {PILLARS_ISLAM.map((pillar, index) => (
            <li key={pillar.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-on-primary-container">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-bold text-on-surface">{pillar.title}</p>
                <p className="text-sm leading-6 text-on-surface-variant">{pillar.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Les 6 piliers de la foi</h3>
        <ol className="mt-3 flex flex-col gap-3">
          {PILLARS_FAITH.map((pillar, index) => (
            <li key={pillar.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary-container text-xs font-bold text-on-secondary-container">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-bold text-on-surface">{pillar.title}</p>
                <p className="text-sm leading-6 text-on-surface-variant">{pillar.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Les prières obligatoires</h3>
        <div className="mt-3 flex flex-col divide-y divide-outline-variant">
          {PRAYERS.map((prayer) => (
            <div key={prayer.name} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-bold text-on-surface">{prayer.name}</p>
                <p className="text-xs text-on-surface-variant">{prayer.time}</p>
              </div>
              <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-bold text-on-surface-variant">
                {prayer.rakats} rakats
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-on-surface-variant">
          Il s'agit des rakats obligatoires, sans compter les prières sunnah. Les horaires exacts dépendent de ta localisation.
        </p>
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Le quotidien du musulman</h3>
        <div className="mt-3 flex flex-col gap-2">
          {DAILY_ESSENTIALS.map((item) => (
            <div key={item.title} className="rounded-lg bg-surface-container px-3 py-2.5">
              <p className="text-sm font-bold text-on-surface">{item.title}</p>
              <p className="text-sm leading-6 text-on-surface-variant">{item.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Halal et haram : les repères</h3>
        <BulletList items={HALAL_HARAM} />
      </Card>

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Le bon comportement</h3>
        <BulletList items={GOOD_CHARACTER} />
      </Card>
    </div>
  );
}

function WomenTab() {
  return (
    <div className="flex flex-col gap-3">
      <SectionCard
        title="Vie de la femme musulmane"
        intro="Des repères pratiques et respectueux pour grandir, se purifier et vivre sa foi avec dignité. Chaque parcours est unique."
        tone="lavender"
      />

      {WOMEN_SECTIONS.map((section) => (
        <Card key={section.title}>
          <h3 className="font-display text-xl font-bold text-primary">{section.title}</h3>
          <p className="mt-1 text-sm leading-6 text-on-surface">{section.text}</p>
          <BulletList items={section.points} />
        </Card>
      ))}

      <Card>
        <h3 className="font-display text-xl font-bold text-primary">Questions fréquentes</h3>
        <div className="mt-3 flex flex-col gap-2">
          {WOMEN_FAQ.map((item) => (
            <details key={item.question} className="rounded-lg bg-surface-container px-3 py-2.5">
              <summary className="cursor-pointer text-sm font-bold text-on-surface">
                {item.question}
              </summary>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">{item.answer}</p>
            </details>
          ))}
        </div>
      </Card>

      <Card className="bg-lavender-tint">
        <p className="flex gap-2 text-xs leading-5 text-on-surface-variant">
          <Info size={16} className="mt-0.5 shrink-0 text-secondary" />
          <span>{ISLAM_DISCLAIMER}</span>
        </p>
      </Card>
    </div>
  );
}

const CONTENT = {
  hadiths: HadithsTab,
  ablutions: AblutionsTab,
  tayammum: TayammumTab,
  essentiels: EssentialsTab,
  femme: WomenTab,
};

export default function IslamGuide() {
  const [tab, setTab] = useState('hadiths');
  const ActiveTab = CONTENT[tab] || HadithsTab;

  return (
    <>
      <PageHeader title="Guide islamique" back="/" right={
        <span className="rounded-full bg-primary-container p-2 text-on-primary-container" aria-hidden="true">
          <MoonStar size={22} />
        </span>
      } />

      <div className="flex flex-col gap-4 px-5 pb-4">
        <Card className="bg-surface-container">
          <p className="text-sm leading-6 text-on-surface">
            Hadiths, ablutions, tayammum et bases essentielles : un guide simple pour apprendre et pratiquer au quotidien.
          </p>
          <p className="mt-2 flex gap-2 text-[11px] leading-4 text-on-surface-variant">
            <Info size={14} className="mt-0.5 shrink-0" />
            <span>{ISLAM_DISCLAIMER}</span>
          </p>
        </Card>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <Chip
              key={id}
              active={tab === id}
              onClick={() => setTab(id)}
              className="inline-flex items-center gap-1.5"
            >
              <Icon size={15} />
              {label}
            </Chip>
          ))}
        </div>

        <ActiveTab />
      </div>
    </>
  );
}
