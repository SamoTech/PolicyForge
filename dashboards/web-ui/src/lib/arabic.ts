import type { Policy } from './policy-types';

export interface ArabicPolicyTranslation {
  id: string;
  titleAr: string;
  categoryAr: string;
  summaryAr: string;
  impactAr: string;
  compatibilityNoteAr: string;
}

export interface ArabicPolicyEntry {
  translation: ArabicPolicyTranslation;
  policy: Policy;
}

export const RISK_AR: Record<string, string> = {
  Critical: 'حرج (Critical)',
  High: 'عالٍ (High)',
  Medium: 'متوسط (Medium)',
  Low: 'منخفض (Low)',
};

/**
 * Curated Arabic translations for the top 20 Critical policies in PolicyForge (P2-5).
 * Style approved by owner on 2026-12-24: natural MENA technical Arabic with all
 * technical identifiers (Registry keys, OMA-URI, PowerShell, GPO paths, MITRE IDs)
 * preserved strictly in English.
 */
export const ARABIC_TOP_20: ArabicPolicyTranslation[] = [
  {
    id: 'WIN-SECURITY-002',
    titleAr: 'تعطيل بروتوكول SMBv1',
    categoryAr: 'أمان الشبكات وتقوية البروتوكولات',
    summaryAr:
      'بروتوكول SMBv1 هو بروتوكول قديم يفتقر إلى التشفير والتحقق من سلامة البيانات، ويحتوي على ثغرات حرجة أبرزها EternalBlue (CVE-2017-0144) التي استُغلت في انتشار برمجيات الفدية WannaCry وNotPetya. توصي Microsoft بتعطيله فوراً مع الاعتماد على SMBv2 وSMBv3.',
    impactAr:
      'يغلق سطح الهجوم الخاص بثغرة EternalBlue (MS17-010) ويمنع الانتشار الجانبي عبر SMBv1 بالكامل.',
    compatibilityNoteAr:
      'قد يؤثر على الطابعات أو أجهزة NAS والماسحات الضوئية القديمة جداً التي تعتمد على SMBv1 فقط.',
  },
  {
    id: 'CRED-001',
    titleAr: 'تفعيل Microsoft LAPS لإدارة كلمة مرور المدير المحلي',
    categoryAr: 'حماية بيانات الاعتماد والحسابات المحلية',
    summaryAr:
      'تقوم ميزة Microsoft LAPS بإدارة وتدوير كلمة مرور حساب Administrator المحلي تلقائياً بحيث تكون فريدة لكل جهاز، مع حفظها بأمان داخل Active Directory أو Entra ID. بدون LAPS، يؤدي تسرب كلمة مرور مدير محلي واحدة إلى إمكانية الانتقال الجانبي على كل الأجهزة المشتركة في نفس الكلمة.',
    impactAr:
      'ينهي مشكلة تكرار كلمة مرور المدير المحلي بين الأجهزة ويوفر سجل تدقيق لكل عملية استرجاع.',
    compatibilityNoteAr:
      'النسخة المدمجة Windows LAPS مدعومة مباشرة على Windows 11 22H2+ وWindows 10 22H2 وServer 2019+.',
  },
  {
    id: 'CRED-002',
    titleAr: 'تعطيل مصادقة WDigest (منع تخزين كلمات المرور كنص صريح في الذاكرة)',
    categoryAr: 'حماية بيانات الاعتماد وذاكرة LSASS',
    summaryAr:
      'بروتوكول WDigest هو بروتوكول مصادقة قديم يخزّن كلمات مرور المستخدمين كنص صريح (Plaintext) داخل ذاكرة عملية LSASS، مما يسهل استخراجها عبر أدوات مثل Mimikatz (sekurlsa::wdigest). تفرض هذه السياسة قيمة التعطيل الصريحة لمنع إعادة التفعيل.',
    impactAr:
      'يمنع استخراج كلمات المرور النصية من ذاكرة LSASS بدون أي تأثير سلبي على أنظمة المصادقة الحديثة.',
    compatibilityNoteAr:
      'قد تتأثر فقط تطبيقات IIS/HTTP Digest القديمة جداً.',
  },
  {
    id: 'ASR-009',
    titleAr: 'حظر سرقة بيانات الاعتماد من عملية LSASS',
    categoryAr: 'تقليل سطح الهجوم (Attack Surface Reduction)',
    summaryAr:
      'تحظر قاعدة ASR هذه محاولات العمليات غير المصرح لها بقراءة ذاكرة lsass.exe التي تحتفظ بـ NTLM hashes وتذاكر Kerberos. تكتشف القاعدة وتمنع استدعاءات OpenProcess() وReadProcessMemory() المستهدفة لـ LSASS والتي تعتمد عليها أدوات مثل Mimikatz وProcDump.',
    impactAr:
      'يوقف محاولات تفريغ الذاكرة عبر Mimikatz وProcDump ويسجّل الحدث Event ID 1121 كطبقة مكملة لـ LSA PPL.',
    compatibilityNoteAr:
      'قد يتعارض مع بعض حلول EDR أو أدوات التشخيص الشرعية التي تقرأ LSASS؛ يُنصح بالتجربة في وضع AuditMode أولاً.',
  },
  {
    id: 'OFFICE-002',
    titleAr: 'حظر تشغيل وحدات الماكرو (Macros) في ملفات Office القادمة من الإنترنت',
    categoryAr: 'أمان Microsoft Office والحماية من التصيّد',
    summaryAr:
      'عند تحميل ملف من الإنترنت (البريد أو المتصفح أو Teams)، يضع Windows عليه علامة Mark of the Web (Zone.Identifier: 3). تفرض هذه السياسة حظراً صارماً على تشغيل VBA Macros في ملفات Word وExcel وPowerPoint وAccess وVisio بدون إظهار زر Enable Content للمستخدم.',
    impactAr:
      'يغلق أكثر من 95% من هجمات التصيّد المعتمدة على مرفقات Office الخبيثة دون منح المستخدم خيار تجاوز التحذير.',
    compatibilityNoteAr:
      'إذا احتاج الفريق لتشغيل ملف ماكرو موثوق من الإنترنت، يلزم نقله إلى Trusted Location معتمد بواسطة فريق الـ IT.',
  },
  {
    id: 'CRED-003',
    titleAr: 'تفعيل حماية LSA Protection (RunAsPPL)',
    categoryAr: 'حماية بيانات الاعتماد وذاكرة LSASS',
    summaryAr:
      'تشغّل هذه السياسة عملية lsass.exe كعملية محمية Protected Process Light (PPL)، مما يمنع أي عملية غير موقّعة رقمياً من Microsoft — حتى بصلاحيات Administrator — من حقن كود أو قراءة الذاكرة الخاصة بـ LSASS.',
    impactAr:
      'يحمي بيانات الاعتماد في الذاكرة ضد أدوات التفريغ المباشر وحقن المكتبات الخبيثة في LSASS.',
    compatibilityNoteAr:
      'تحقق قبل التفعيل من عدم وجود حزم مصادقة أو إضافات طرف ثالث غير متوافقة مع PPL عبر مراجعة سجلات Event Viewer.',
  },
  {
    id: 'CRED-004',
    titleAr: 'تفعيل Windows Defender Credential Guard',
    categoryAr: 'حماية بيانات الاعتماد والعزل الافتراضي',
    summaryAr:
      'تستخدم ميزة Credential Guard تقنية Virtualization-Based Security (VBS) لعزل NTLM hashes وتذاكر Kerberos TGT داخل حاوية محمية بـ Hyper-V معزولة عن نواة النظام. حتى لو حصل المهاجم على صلاحيات SYSTEM لا يمكنه قراءة الأسرار المعزولة.',
    impactAr:
      'يُفشل هجمات Pass-the-Hash وPass-the-Ticket على الأجهزة المدعومة بـ VBS وTPM 2.0.',
    compatibilityNoteAr:
      'يتطلب معالجاً يدعم المحاكاة الافتراضية مع UEFI Secure Boot وTPM 2.0؛ وقد يؤثر على بعض بروتوكولات Wi-Fi/VPN التي تعتمد على NTLMv1 أو MS-CHAPv2.',
  },
  {
    id: 'CRED-005',
    titleAr: 'حظر مصادقة NTLMv1 والاعتماد على NTLMv2 فقط',
    categoryAr: 'حماية بيانات الاعتماد وبروتوكولات الشبكة',
    summaryAr:
      'تجزئات LM وNTLMv1 ضعيفة تشفيرياً ويمكن كسرها خلال ثوانٍ باستخدام العتاد الحديث. ضبط مستوى LmCompatibilityLevel على 5 يُلزم النظام بإرسال استجابات NTLMv2 فقط ورفض جميع طلبات LM وNTLMv1 الواردة.',
    impactAr:
      'يغلق هجمات التقاط وكسر تجزئات NTLMv1 وهجمات الترحيل (NTLM Relay) الضعيفة على الشبكة الداخلية.',
    compatibilityNoteAr:
      'راجع الأجهزة القديمة (مثل طابعات الشبكة أو تطبيقات Linux/Samba القديمة) للتأكد من دعمها لـ NTLMv2 قبل التعميم.',
  },
  {
    id: 'ASR-001',
    titleAr: 'حظر استغلال تعريفات النواة الضعيفة الموقّعة (BYOVD)',
    categoryAr: 'تقليل سطح الهجوم (Attack Surface Reduction)',
    summaryAr:
      'تمنع قاعدة ASR هذه هجمات Bring Your Own Vulnerable Driver (BYOVD) حيث يحمّل المهاجمون تعريفات نواة موقّعة رقمياً لكنها تحتوي على ثغرات (مثل RTCore64.sys أو gdrv.sys) لتعطيل برامج الحماية وتصعيد الصلاحيات إلى مستوى Kernel.',
    impactAr:
      'يوقف تقنية شائعة جداً تستخدمها عصابات الفدية لتعطيل EDR وMicrosoft Defender قبل بدء التشفير.',
    compatibilityNoteAr:
      'نادراً ما يؤثر على أدوات مراقبة العتاد القديمة جداً؛ يُنصح بمراقبة وضع Audit في مجموعة الاختبار أولاً.',
  },
  {
    id: 'ASR-008',
    titleAr: 'حظر إنشاء العمليات الناتجة عن أوامر PSExec وWMI',
    categoryAr: 'تقليل سطح الهجوم (Attack Surface Reduction)',
    summaryAr:
      'تمنع هذه القاعدة إنشاء عمليات جديدة عبر PSExec وWMI — وهما أكثر أداتين يُساء استخدامهما في الانتقال الجانبي (Lateral Movement) داخل الشبكات المؤسسية ونشر برمجيات الفدية عبر الأجهزة.',
    impactAr:
      'يعرقل انتشار المهاجمين بين الأجهزة باستخدام أدوات الإدارة عن بُعد القياسية في Windows.',
    compatibilityNoteAr:
      'قد يؤثر على أدوات الإدارة أو الجرد الداخلية (مثل SCCM أو سكريبتات الدعم الفني) التي تعتمد على WMI/PSExec؛ أضف استثناءات محددة أو جرّب بوضع Audit أولاً.',
  },
  {
    id: 'ASR-013',
    titleAr: 'تفعيل الحماية المتقدمة ضد برمجيات الفدية (Ransomware)',
    categoryAr: 'تقليل سطح الهجوم (Attack Surface Reduction)',
    summaryAr:
      'توفّر هذه القاعدة اكتشافاً سلوكياً وسحابياً متقدماً لإيقاف أنماط برمجيات الفدية مثل التشفير السريع للملفات أو إعادة التسمية الجماعية أو حذف نسخ الظل (Shadow Copies) قبل إتمام الضرر.',
    impactAr:
      'يضيف خط دفاع سلوكي فوري ضد سلالات الفدية الجديدة التي لم تُدرج توقيعاتها بعد.',
    compatibilityNoteAr:
      'يعتمد على تفعيل Microsoft Defender Cloud-Delivered Protection لتحقيق أعلى دقة وتقليل الإنذارات الكاذبة.',
  },
  {
    id: 'DEF-001',
    titleAr: 'تفعيل الحماية الفورية في Microsoft Defender (Real-Time Protection)',
    categoryAr: 'أمان Microsoft Defender',
    summaryAr:
      'تراقب الحماية الفورية عمليات نظام الملفات وتشغيل العمليات واتصالات الشبكة وتعديلات السجل باستمرار لاكتشاف السلوك الخبيث. تفرض هذه السياسة بقاء الحماية الفورية مفعّلة ومنع تعطيلها.',
    impactAr:
      'يضمن استمرار طبقة الكشف الأساسية في Microsoft Defender Antivirus على كل الأجهزة.',
    compatibilityNoteAr:
      'في حالة استخدام حل مضاد فيروسات بديل معتمد، تأكد من ضبط سياسات التعارض وفق توصيات المزوّد.',
  },
  {
    id: 'DEF-008',
    titleAr: 'تفعيل الحماية من العبث (Tamper Protection)',
    categoryAr: 'أمان Microsoft Defender',
    summaryAr:
      'تمنع ميزة Tamper Protection أي تعديل غير مصرح به على إعدادات Microsoft Defender عبر السجل أو PowerShell أو Group Policy من خارج قنوات الإدارة الموثوقة (مثل Intune أو Microsoft Defender Portal).',
    impactAr:
      'يمنع المهاجمين وبرمجيات الفدية من إيقاف الحماية الفورية أو إضافة استثناءات خبيثة بعد اختراق الجهاز.',
    compatibilityNoteAr:
      'عند تفعيل Tamper Protection، يجب إدارة إعدادات Defender عبر Intune/Security Center لأن التعديلات المحلية في Registry ستُرفض.',
  },
  {
    id: 'FW-005',
    titleAr: 'حظر اتصالات RDP الواردة من الإنترنت (ملف Public)',
    categoryAr: 'جدار حماية Windows (Windows Firewall)',
    summaryAr:
      'تمنع هذه السياسة اتصالات سطح المكتب البعيد (TCP/UDP 3389) الواردة على ملف الشبكة العام (Public Profile)، لحماية الأجهزة المحمولة والخوادم من هجمات التخمين العنيف واستغلال ثغرات RDP المكشوفة على الإنترنت.',
    impactAr:
      'يُزيل أحد أكثر منافذ الاختراق الأولي استغلالاً في هجمات الفدية.',
    compatibilityNoteAr:
      'للوصول عن بُعد استخدم VPN أو RD Gateway أو Azure Bastion بدلاً من فتح منفذ 3389 مباشرة على الإنترنت.',
  },
  {
    id: 'FW-006',
    titleAr: 'حظر اتصالات SMB الواردة وتقييد الانتقال الجانبي',
    categoryAr: 'جدار حماية Windows (Windows Firewall)',
    summaryAr:
      'تقيّد هذه السياسة اتصالات SMB الواردة على المنفذ TCP 445 عبر جدار الحماية، خاصة على ملف الشبكة العام وبين محطات العمل (Workstation-to-Workstation)، لقطع المسار الأشهر لانتشار الهجمات داخل الشبكة.',
    impactAr:
      'يمنع الوصول لمشاركات الشبكة الإدارية (ADMIN$/C$) من الشبكات غير الموثوقة ويحد من الانتشار الجانبي.',
    compatibilityNoteAr:
      'تأكد من السماح بالاتصال اللازم لخوادم الملفات ووحدات التحكم بالمجال (Domain Controllers) ضمن ملف Domain فقط.',
  },
  {
    id: 'LSO-003',
    titleAr: 'منع تخزين تجزئة LAN Manager (NoLMHash)',
    categoryAr: 'خيارات الأمان المحلية (Local Security Options)',
    summaryAr:
      'تمنع هذه السياسة نظام Windows من حفظ تجزئة LAN Manager (LM Hash) الضعيفة للغاية عند تغيير كلمة المرور التالية، وتُبقي فقط على تجزئة NT الأقوى.',
    impactAr:
      'يحمي قاعدة بيانات SAM وActive Directory من احتواء تجزئات كلمات مرور يمكن كسرها في لحظات.',
    compatibilityNoteAr:
      'مفعّل افتراضياً في الإصدارات الحديثة، وفرضه بالسياسة يمنع تعطيله عن طريق الخطأ ولا يؤثر على الأنظمة الحديثة.',
  },
  {
    id: 'PRINT-001',
    titleAr: 'تعطيل خدمة Print Spooler على الأجهزة التي لا تحتاج للطباعة',
    categoryAr: 'أمان الطباعة (Print Security)',
    summaryAr:
      'تعمل خدمة Print Spooler (spoolsv.exe) بصلاحيات SYSTEM وكانت هدفاً لثغرات حرجة مثل PrintNightmare (CVE-2021-34527) وPrinterBug. تعطيلها على الخوادم والأجهزة التي لا تطبع يزيل سطح هجوم خطيراً فوراً.',
    impactAr:
      'يقضي تماماً على مخاطر تنفيذ الكود عن بُعد وإجبار المصادقة (NTLM Coercion) عبر Print Spooler على الخوادم غير المخصصة للطباعة.',
    compatibilityNoteAr:
      'لا تطبّق هذه السياسة على خوادم الطباعة أو محطات العمل التي تستخدم طابعات محلية أو شبكية (استخدم PRINT-003 بدلاً منها).',
  },
  {
    id: 'PRINT-002',
    titleAr: 'تقييد Point and Print للخوادم المعتمدة فقط',
    categoryAr: 'أمان الطباعة (Print Security)',
    summaryAr:
      'تقيّد هذه السياسة ميزة Point and Print بحيث لا يُسمح بتثبيت تعريفات الطابعات إلا من خوادم طباعة محددة ومعتمدة مع إلزام وجود صلاحيات إدارية ومطالبات رفع الصلاحيات (UAC) عند التثبيت أو التحديث.',
    impactAr:
      'يغلق مسار استغلال PrintNightmare لتحميل ملفات DLL خبيثة بصلاحيات SYSTEM عبر خوادم طباعة مزيفة.',
    compatibilityNoteAr:
      'يتطلب إدراج أسماء خوادم الطباعة المعتمدة (FQDN) بدقة داخل إعداد Package Point and Print في بيئة العمل.',
  },
  {
    id: 'SMB-004',
    titleAr: 'إلزام التوقيع الرقمي لاتصالات SMB على الخادم (SMB Server Signing)',
    categoryAr: 'أمان بروتوكول SMB',
    summaryAr:
      'تُلزم هذه السياسة بتوقيع جميع جلسات SMB الواردة إلى خادم الملفات رقمياً، مما يضمن التحقق من هوية الطرفين وسلامة الحزم أثناء النقل ويمنع التلاعب أو إعادة توجيه المصادقة.',
    impactAr:
      'يُفشل هجمات NTLM Relay وMan-in-the-Middle على مشاركات الملفات داخل الشبكة الداخلية.',
    compatibilityNoteAr:
      'مفعّل افتراضياً على Domain Controllers؛ تأكد من دعم الأجهزة الطرفية وأنظمة NAS لتوقيع SMB قبل فرضه على خوادم الملفات.',
  },
  {
    id: 'WIN-SECURITY-013',
    titleAr: 'إلزام المصادقة على مستوى الشبكة لسطح المكتب البعيد (RDP NLA)',
    categoryAr: 'إعدادات الأمان والوصول عن بُعد',
    summaryAr:
      'تفرض ميزة Network Level Authentication (NLA) مصادقة المستخدم قبل إنشاء جلسة RDP كاملة وإظهار شاشة تسجيل الدخول، مما يحمي الخادم من هجمات استنزاف الموارد وثغرات ما قبل المصادقة مثل BlueKeep.',
    impactAr:
      'يقلل بشكل كبير سطح هجوم RDP ويمنع الاتصالات غير المصادق عليها من الوصول لشاشة تسجيل الدخول.',
    compatibilityNoteAr:
      'تأكد من استخدام عملاء RDP حديثة تدعم CredSSP/NLA قبل تفعيل السياسة على الخوادم البعيدة.',
  },
];

export const ARABIC_TOP_20_IDS = new Set(ARABIC_TOP_20.map((t) => t.id));

export function getArabicTopPolicies(policies: Policy[]): ArabicPolicyEntry[] {
  const byId = new Map(policies.map((p) => [p.id, p]));
  const result: ArabicPolicyEntry[] = [];
  for (const translation of ARABIC_TOP_20) {
    const policy = byId.get(translation.id);
    if (policy) {
      result.push({ translation, policy });
    }
  }
  return result;
}
