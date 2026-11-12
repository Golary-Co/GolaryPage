import PageHero from "@/components/PageHero";
import EmptyCatalog from "@/components/EmptyCatalog";

export const metadata = { title: "Ofertas" };

export default function OffersPage() {
  return (
    <>
      <PageHero title="Ofertas" text="Precios especiales directo de fábrica, por tiempo limitado." crumb="Ofertas" accent="#e4002b" />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <EmptyCatalog
          title="Pronto tendremos ofertas"
          text="Todavía no tenemos descuentos activos. Síguenos o pregúntanos por WhatsApp para enterarte apenas salgan."
        />
      </div>
    </>
  );
}
