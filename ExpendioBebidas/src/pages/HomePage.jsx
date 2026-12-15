import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import PublicLayout from "../components/layout/PublicLayout";

function HomePage() {
  useEffect(() => {
    Swal.fire({
      icon: "info",
      title: "Aviso Importante",
      width: "36rem",
      html: `
        <div class="text-center space-y-3 text-sm text-gray-700">
          <p class="font-bold text-gray-900">
            Se informa que se ha modificado el Alias para las transferencias bancarias.
          </p>
          <p class="font-bold text-amber-700 uppercase text-xs tracking-wide">
            ⚠️ Solamente se reciben transferencias bancarias
          </p>
          <p class="text-xs text-gray-600 leading-relaxed">
            La misma deberá efectuarse una vez terminado el procedimiento de verificación de la documentación presentada, utilizando los siguientes datos:
          </p>
          <div class="bg-gray-50 border border-gray-200 rounded-xl p-4 text-left text-xs text-gray-800 space-y-2 font-mono">
            <div class="flex justify-between gap-2 border-b border-gray-200 pb-1.5">
              <span class="font-semibold text-gray-600 font-sans">Alias:</span>
              <span class="font-bold text-blue-700">Expendio.2026</span>
            </div>
            <div class="flex justify-between gap-2 border-b border-gray-200 pb-1.5">
              <span class="font-semibold text-gray-600 font-sans">CBU:</span>
              <span class="font-bold text-gray-900">2850001030094257979021</span>
            </div>
            <div class="flex justify-between gap-2 border-b border-gray-200 pb-1.5">
              <span class="font-semibold text-gray-600 font-sans">Banco:</span>
              <span>Banco Macro S.A.</span>
            </div>
            <div class="flex justify-between gap-2 border-b border-gray-200 pb-1.5">
              <span class="font-semibold text-gray-600 font-sans">Titular:</span>
              <span class="text-right">TESORERIA GENERAL DE LA PROVINCIA</span>
            </div>
            <div class="flex justify-between gap-2 border-b border-gray-200 pb-1.5">
              <span class="font-semibold text-gray-600 font-sans">CUIT:</span>
              <span>30-67239401-1</span>
            </div>
            <div class="pt-1 text-[11px] text-gray-600 font-sans">
              <strong>Denominación:</strong> FONDO ESPECIAL PROVINCIAL EXPENDIO DE BEBIDAS ALCOHOLICAS
            </div>
          </div>
          <p class="text-xs text-gray-800 font-medium pt-1">
            📧 Una vez efectuada la transferencia, se deberá enviar el comprobante de pago al correo:
            <a href="mailto:expendio.aranceles@misiones.gov.ar" class="underline font-bold text-blue-600">
              expendio.aranceles@misiones.gov.ar
            </a>
          </p>
        </div>
      `,
      confirmButtonText: "OK",
    });
  }, []);

  return (
    <PublicLayout maxWidth="max-w-2xl">
      <div className="backdrop-blur-md bg-white/95 rounded-2xl p-8 sm:p-12 border border-white/30 shadow-2xl text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-8">
          Solicitud Provincial de Expendio de Bebidas
        </h1>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            to="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-medium py-3 px-6 rounded-xl shadow-theme-xs transition-all duration-150 transform active:scale-[0.99] cursor-pointer focus:ring-4 focus:ring-brand-500/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Iniciar Nuevo Registro
          </Link>

          <Link
            to="/consulta-estado"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-medium py-3 px-6 rounded-xl shadow-theme-xs transition-all duration-150 transform active:scale-[0.99] cursor-pointer focus:ring-4 focus:ring-brand-500/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Consultar Estado de Trámite
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

export default HomePage;
