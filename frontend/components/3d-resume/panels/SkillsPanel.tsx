"use client";

import { useTranslations } from 'next-intl';

interface SkillCard {
    title: string;
    description: string;
    tags: string[];
}

export default function SkillsPanel() {
    const t = useTranslations('skills');
    return (
        <div className="space-y-8">
            <p className="text-sm leading-7 text-[#CDCDCD]/75">{t('subtitle')}</p>
            {(['card1', 'card2'] as const).map(key => {
                const card = t.raw(`bento.${key}`) as SkillCard;
                return (
                    <section key={key} className="pt-6 border-t border-[#636363]/30">
                        <h3 className="text-base font-medium text-[#CDCDCD] mb-3">{card.title}</h3>
                        <p className="text-sm text-[#CDCDCD]/75 leading-7 mb-4">{card.description}</p>
                        <ul className="flex flex-wrap gap-x-5 gap-y-2">
                            {card.tags.map(tag => <li key={tag} className="text-sm text-[#636363]">{tag}</li>)}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
}
