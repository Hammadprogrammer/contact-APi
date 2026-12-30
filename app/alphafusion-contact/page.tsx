import AlphaFusionContactForm from "../../standalone/AlphaFusionContactForm";

export default function AlphaFusionContactPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-100 p-4">
      <AlphaFusionContactForm apiUrl="/api/alphafusion-contact" />
    </div>
  );
}
