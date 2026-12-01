import type { ProxyResponse } from '../../types';
import { isS4UiHost, toS4ApiBaseUrl } from '../../utils/sapUrl';

export interface Diagnosis {
  title: string;
  summary: string;
  checks: string[];
  fix?: string;
}

function isSamlLoginPage(body: unknown): boolean {
  return typeof body === 'string' && /SAMLRequest|saml2\/idp/i.test(body);
}

/** Yanıt bağlantı/yetki sorunu gösteriyorsa kullanıcıya ne eksik olduğunu anlatan teşhis döner. */
export function diagnoseResponse(response: ProxyResponse): Diagnosis | null {
  const apiUrl = response.url && isS4UiHost(response.url) ? toS4ApiBaseUrl(response.url) : null;

  if (isSamlLoginPage(response.body) || apiUrl) {
    return {
      title: 'İstek SAP giriş sayfasına yönlendi',
      summary:
        'Yanıt veri değil, SAP\'nin kullanıcı giriş (SAML) sayfası. Durum kodu 200 görünse de API çağrısı başarısız oldu. ' +
        'Bu, ortamın Base URL\'sinin API adresi yerine Fiori (UI) adresi olmasından kaynaklanır.',
      checks: [
        'Ortamın Base URL\'sinde host\'un "-api" içerdiğinden emin olun (örn. my123456-api.s4hana.cloud.sap).',
        'Fiori\'yi tarayıcıda açtığınız adres API adresi değildir.',
      ],
      fix: apiUrl ? `Base URL'yi şu şekilde değiştirin: ${apiUrl}` : undefined,
    };
  }

  if (response.status === 401) {
    return {
      title: 'Kimlik doğrulama başarısız (401)',
      summary: 'SAP, ortamda kayıtlı kullanıcı adı / şifre ile girişi kabul etmedi.',
      checks: [
        'Kullanıcı, Communication Arrangement\'taki Communication User olmalı. Kişisel (business) kullanıcı ile API çağrılamaz.',
        'Kullanıcı adı birebir doğru mu? Büyük/küçük harf ve baştaki/sondaki boşluklara dikkat edin.',
        'Şifre doğru mu? Communication User şifresi yakın zamanda değiştirildiyse ortamdaki şifreyi güncelleyin.',
        'Communication User kilitli ya da şifresinin süresi dolmuş olabilir ("Maintain Communication Users" uygulamasından kontrol edin).',
        'Base URL doğru tenant\'ı gösteriyor mu? Kullanıcı başka bir tenant\'ta (Dev/Test/Prod) tanımlı olabilir.',
      ],
      fix: 'Kenar çubuğundaki ortam ayarlarından kullanıcı adı ve şifreyi güncelleyip tekrar deneyin.',
    };
  }

  if (response.status === 403) {
    return {
      title: 'Yetki yok (403)',
      summary: 'Giriş başarılı ama bu kullanıcının bu API\'yi çağırma yetkisi yok.',
      checks: [
        'Bu API\'nin Communication Scenario\'su (örn. SAP_COM_0109) için bir Communication Arrangement oluşturulmuş mu?',
        'Arrangement\'ta, ortamda kullandığınız Communication System / Communication User seçili mi?',
        'Veri değiştiren isteklerde (POST/PATCH/DELETE) inbound servisin yazma erişimi açık mı?',
      ],
    };
  }

  return null;
}

export function ResponseDiagnosisDialog({ diagnosis, onClose }: { diagnosis: Diagnosis; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-yellow-100 text-yellow-700 flex items-center justify-center text-lg flex-shrink-0">
            ⚠️
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-800 mt-1">{diagnosis.title}</h3>
            <p className="text-sm text-gray-600 mt-2">{diagnosis.summary}</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Kontrol edin</p>
          <ul className="space-y-1.5">
            {diagnosis.checks.map(c => (
              <li key={c} className="flex gap-2 text-sm text-gray-700">
                <span className="text-gray-400 flex-shrink-0">•</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>

        {diagnosis.fix && (
          <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-800 text-sm px-3 py-2 rounded break-words">
            {diagnosis.fix}
          </div>
        )}

        <div className="flex justify-end mt-5">
          <button onClick={onClose} className="btn-primary text-sm" autoFocus>
            Anladım
          </button>
        </div>
      </div>
    </div>
  );
}
