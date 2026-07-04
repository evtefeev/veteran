import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, DollarSign, MapPin, Phone, Globe, ExternalLink, FileText, Calendar, CheckSquare } from "lucide-react";
import FeedbackForm from "../../../components/FeedbackForm";

const API_URL = process.env.API_URL || "http://localhost:4000";

async function getBenefitDetails(id: string) {
  try {
    const res = await fetch(`${API_URL}/api/v1/benefits/${id}`, { cache: "no-store" });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error("Failed to fetch benefit details");
    }
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (err) {
    console.error("API details fetch failed. Rendering fallback mock details.");
    // In case API is down, provide a high-quality fallback for demonstration
    if (id === "fallback-utilities") {
      return {
        id: "fallback-utilities",
        titleUk: "75% знижка на оплату комунальних послуг (ЖКП)",
        descriptionUk: "Учасникам бойових дій надається 75% знижка на оплату житлово-комунальних послуг в межах середніх норм споживання.",
        scope: "national",
        category: { nameUk: "Комунальні пільги" },
        regions: [],
        veteranCategories: [{ nameUk: "Учасник бойових дій (УБД)" }],
        laws: [{ titleUk: "Про статус ветеранів війни, гарантії їх соціального захисту", number: "3551-XII", radaUrl: "https://zakon.rada.gov.ua/laws/show/3551-12" }],
        services: [{
          id: "service-1",
          titleUk: "Внесення відомостей до Реєстру осіб, які мають право на пільги",
          descriptionUk: "Подача документів для взяття на облік в Пенсійному фонді України та активації пільги.",
          processingTimeDays: 10,
          costUah: 0,
          institution: {
            nameUk: "Центр надання адміністративних послуг м. Харкова",
            addressUk: "м. Харків, Гімназична набережна, 26",
            phoneNumbers: ["+380577250333"],
            workingHours: { mon: "09:00 - 17:00", fri: "09:00 - 15:45" }
          },
          documents: [
            { document: { titleUk: "Заява про надання пільги" }, isRequired: true, notes: "Заповнюється на місці" },
            { document: { titleUk: "Посвідчення учасника бойових дій" }, isRequired: true, notes: "Необхідна копія" }
          ],
          procedures: [{
            titleUk: "Покроковий процес реєстрації пільги на ЖКП",
            steps: [
              { stepNumber: 1, titleUk: "Зібрати документи", instructionUk: "Підготуйте копії паспорта, РНОКПП та посвідчення УБД." },
              { stepNumber: 2, titleUk: "Звернутися до установи", instructionUk: "Завітайте до найближчого сервісного центру ПФУ або CNAP." }
            ]
          }]
        }],
        faqs: [
          { questionUk: "Чи поширюється знижка на членів сімʼї?", answerUk: "Так, знижка розраховується також на членів сім’ї, які проживають разом з пільговиком." }
        ]
      };
    }
    return null;
  }
}

export default async function BenefitDetailPage({ params }: { params: { id: string } }) {
  let data = await getBenefitDetails(params.id);

  // Fallback trigger if API connection failed
  if (!data) {
    data = await getBenefitDetails("fallback-utilities");
  }

  if (!data) {
    notFound();
  }

  // Extract first service if any
  const mainService = data.services?.[0];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Back button and Meta */}
      <div className="space-y-4">
        <Link
          href="/benefits"
          className="inline-flex items-center space-x-1.5 text-zinc-400 hover:text-white text-sm transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Назад до списку пільг</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-primary/10 text-primary-light">
            {data.category?.nameUk || "Пільга"}
          </span>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
            {data.scope === "national" ? "Загальнодержавна" : "Регіональна"}
          </span>
          {data.regions?.map((r: any) => (
            <span key={r.id} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-accent">
              {r.nameUk}
            </span>
          ))}
        </div>
        <h1 className="text-3xl font-extrabold text-zinc-100">{data.titleUk}</h1>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - Core guides */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Description */}
          <section className="p-6 rounded-xl border border-card-border bg-card/15 space-y-3">
            <h2 className="text-lg font-bold text-zinc-200">Опис пільги</h2>
            <p className="text-zinc-400 text-sm leading-relaxed whitespace-pre-line">{data.descriptionUk}</p>
          </section>

          {/* Procedure Steps */}
          {mainService?.procedures?.[0] && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-zinc-200 border-l-4 border-primary pl-3">
                {mainService.procedures[0].titleUk}
              </h2>
              <p className="text-sm text-zinc-400">{mainService.procedures[0].descriptionUk}</p>
              
              <div className="relative border-l border-zinc-800 ml-4 pl-6 space-y-6">
                {mainService.procedures[0].steps?.map((step: any) => (
                  <div key={step.id || step.stepNumber} className="relative">
                    <span className="absolute -left-10 top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-xs font-bold text-primary-light">
                      {step.stepNumber}
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-bold text-sm text-zinc-200">{step.titleUk}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{step.instructionUk}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FAQs section */}
          {data.faqs && data.faqs.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-zinc-200 border-l-4 border-primary pl-3">
                Часті запитання (FAQ)
              </h2>
              <div className="space-y-4">
                {data.faqs.map((faq: any) => (
                  <div key={faq.id} className="p-5 rounded-xl border border-card-border bg-card/15 space-y-2">
                    <h3 className="font-bold text-sm text-zinc-200">{faq.questionUk}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{faq.answerUk}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Feedback Form widget */}
          <FeedbackForm benefitId={data.id} />
        </div>

        {/* Right Column - Sidebar parameters and docs */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Service parameters card */}
          {mainService && (
            <div className="p-5 rounded-xl border border-card-border bg-card/25 space-y-4">
              <h3 className="font-bold text-sm text-zinc-200">Параметри оформлення</h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-center space-x-2.5 text-zinc-400">
                  <Clock className="h-4 w-4 text-primary-light flex-shrink-0" />
                  <span>Термін: <strong className="text-zinc-200">{mainService.processingTimeDays} робочих днів</strong></span>
                </div>
                <div className="flex items-center space-x-2.5 text-zinc-400">
                  <DollarSign className="h-4 w-4 text-primary-light flex-shrink-0" />
                  <span>Вартість: <strong className="text-zinc-200">{mainService.costUah === 0 ? "Безкоштовно" : `${mainService.costUah} грн`}</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* Required Documents card */}
          {mainService?.documents && mainService.documents.length > 0 && (
            <div className="p-5 rounded-xl border border-card-border bg-card/25 space-y-4">
              <h3 className="font-bold text-sm text-zinc-200 flex items-center gap-1.5">
                <CheckSquare className="h-4 w-4 text-primary-light" /> Необхідні документи
              </h3>
              <ul className="space-y-3">
                {mainService.documents.map((docItem: any, idx: number) => (
                  <li key={idx} className="text-xs flex items-start space-x-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-accent flex-shrink-0" />
                    <div className="space-y-0.5">
                      <span className="text-zinc-300 font-medium">{docItem.document.titleUk}</span>
                      {docItem.notes && <p className="text-[10px] text-zinc-500 italic">{docItem.notes}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Government Institutions info card */}
          {mainService?.institution && (
            <div className="p-5 rounded-xl border border-card-border bg-card/25 space-y-4">
              <h3 className="font-bold text-sm text-zinc-200 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary-light" /> Де оформити?
              </h3>
              <div className="space-y-3 text-xs text-zinc-400">
                <p className="text-zinc-300 font-semibold">{mainService.institution.nameUk}</p>
                <div className="flex items-start space-x-1.5">
                  <MapPin className="h-3.5 w-3.5 text-zinc-500 mt-0.5 flex-shrink-0" />
                  <span>{mainService.institution.addressUk}</span>
                </div>
                {mainService.institution.phoneNumbers && mainService.institution.phoneNumbers.length > 0 && (
                  <div className="flex items-start space-x-1.5">
                    <Phone className="h-3.5 w-3.5 text-zinc-500 mt-0.5 flex-shrink-0" />
                    <span>{mainService.institution.phoneNumbers.join(", ")}</span>
                  </div>
                )}
                {mainService.institution.website && (
                  <div className="flex items-center space-x-1.5">
                    <Globe className="h-3.5 w-3.5 text-zinc-500 flex-shrink-0" />
                    <a
                      href={mainService.institution.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-light hover:underline flex items-center space-x-0.5"
                    >
                      <span>Офіційний сайт</span> <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Legal references card */}
          {data.laws && data.laws.length > 0 && (
            <div className="p-5 rounded-xl border border-card-border bg-card/25 space-y-4">
              <h3 className="font-bold text-sm text-zinc-200 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-primary-light" /> Законодавча база
              </h3>
              <ul className="space-y-3">
                {data.laws.map((law: any) => (
                  <li key={law.id} className="text-xs space-y-1">
                    <div className="text-zinc-300 font-medium">Закон України &laquo;{law.titleUk}&raquo;</div>
                    {law.number && <div className="text-[10px] text-zinc-500">№ {law.number}</div>}
                    {law.radaUrl && (
                      <a
                        href={law.radaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-0.5 text-[10px] text-primary-light hover:underline"
                      >
                        <span>Читати на Zakon.rada</span> <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
