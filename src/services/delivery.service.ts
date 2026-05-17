import { db } from '@/lib/db'
import { wilayas, deliveryCompanies } from '@/lib/db/schema'
import { eq, asc } from 'drizzle-orm'
import type { Wilaya, DeliveryCompany, DeliveryCost } from '@/types/shop'

export const WILAYA_DELIVERY_COSTS: Record<string, { cost: number; days: number }> = {
  '01': { cost: 400, days: 2 }, '02': { cost: 450, days: 2 }, '03': { cost: 400, days: 2 },
  '04': { cost: 450, days: 3 }, '05': { cost: 400, days: 2 }, '06': { cost: 400, days: 2 },
  '07': { cost: 500, days: 3 }, '08': { cost: 400, days: 2 }, '09': { cost: 400, days: 2 },
  '10': { cost: 400, days: 2 }, '11': { cost: 800, days: 4 }, '12': { cost: 500, days: 3 },
  '13': { cost: 500, days: 3 }, '14': { cost: 450, days: 3 }, '15': { cost: 450, days: 3 },
  '16': { cost: 350, days: 1 }, '17': { cost: 500, days: 3 }, '18': { cost: 450, days: 3 },
  '19': { cost: 450, days: 3 }, '20': { cost: 450, days: 3 }, '21': { cost: 450, days: 3 },
  '22': { cost: 500, days: 3 }, '23': { cost: 450, days: 3 }, '24': { cost: 450, days: 3 },
  '25': { cost: 450, days: 3 }, '26': { cost: 400, days: 2 }, '27': { cost: 400, days: 2 },
  '28': { cost: 450, days: 3 }, '29': { cost: 450, days: 3 }, '30': { cost: 700, days: 4 },
  '31': { cost: 500, days: 3 }, '32': { cost: 500, days: 3 }, '33': { cost: 900, days: 5 },
  '34': { cost: 450, days: 3 }, '35': { cost: 400, days: 2 }, '36': { cost: 450, days: 3 },
  '37': { cost: 800, days: 4 }, '38': { cost: 450, days: 3 }, '39': { cost: 700, days: 4 },
  '40': { cost: 500, days: 3 }, '41': { cost: 500, days: 3 }, '42': { cost: 400, days: 2 },
  '43': { cost: 450, days: 3 }, '44': { cost: 400, days: 2 }, '45': { cost: 800, days: 5 },
  '46': { cost: 500, days: 3 }, '47': { cost: 800, days: 5 }, '48': { cost: 400, days: 2 },
  '49': { cost: 900, days: 5 }, '50': { cost: 900, days: 5 }, '51': { cost: 900, days: 5 },
  '52': { cost: 900, days: 5 }, '53': { cost: 900, days: 5 }, '54': { cost: 400, days: 2 },
  '55': { cost: 900, days: 5 }, '56': { cost: 800, days: 4 }, '57': { cost: 900, days: 5 },
  '58': { cost: 1000, days: 6 },
}

export const SOUTH_WILAYAS = ['11', '30', '33', '37', '39', '45', '47', '49', '50', '51', '52', '53', '54', '55', '56', '57', '58']

export class DeliveryService {
  async getAllWilayas(): Promise<Wilaya[]> {
    const result = await db.select().from(wilayas).orderBy(asc(wilayas.code))
    if (result.length) return result as Wilaya[]
    return this.seedWilayas()
  }

  async getWilayaByCode(code: string): Promise<Wilaya | null> {
    const result = await db.select().from(wilayas).where(eq(wilayas.code, code)).limit(1)
    if (result.length) return result[0] as Wilaya
    const allWilayas = await this.getAllWilayas()
    return allWilayas.find(w => w.code === code) ?? null
  }

  async getDeliveryCost(wilayaCode: string): Promise<DeliveryCost> {
    const wilaya = await this.getWilayaByCode(wilayaCode)
    if (!wilaya) throw new Error(`Wilaya not found: ${wilayaCode}`)
    const deliveryInfo = WILAYA_DELIVERY_COSTS[wilayaCode] ?? { cost: 500, days: 3 }
    return { wilayaCode, wilayaName: wilaya.nameAr, cost: parseFloat(wilaya.deliveryCost ?? deliveryInfo.cost.toString()), estimatedDays: wilaya.deliveryDays ?? deliveryInfo.days, isSouth: SOUTH_WILAYAS.includes(wilayaCode) }
  }

  async getActiveDeliveryCompanies(): Promise<DeliveryCompany[]> {
    const result = await db.select().from(deliveryCompanies).where(eq(deliveryCompanies.isActive, true))
    return result as DeliveryCompany[]
  }

  async getDeliveryCompaniesByWilaya(wilayaCode: string): Promise<DeliveryCompany[]> {
    const companies = await this.getActiveDeliveryCompanies()
    const isSouth = SOUTH_WILAYAS.includes(wilayaCode)
    if (isSouth) return companies.filter(c => c.slug === 'yalidine' || c.slug === 'maystro' || c.slug === 'ecotrans')
    return companies
  }

  async calculateDeliveryTime(wilayaCode: string): Promise<{ minDays: number; maxDays: number }> {
    const deliveryInfo = WILAYA_DELIVERY_COSTS[wilayaCode]
    if (!deliveryInfo) return { minDays: 2, maxDays: 4 }
    const isSouth = SOUTH_WILAYAS.includes(wilayaCode)
    return { minDays: deliveryInfo.days, maxDays: deliveryInfo.days + (isSouth ? 2 : 1) }
  }

  private async seedWilayas(): Promise<Wilaya[]> {
    const wilayasData = [
      { code: '01', nameAr: 'أدرار', nameFr: 'Adrar' }, { code: '02', nameAr: 'الشلف', nameFr: 'Chlef' },
      { code: '03', nameAr: 'الأغواط', nameFr: 'Laghouat' }, { code: '04', nameAr: 'أم البواقي', nameFr: 'Oum El Bouaghi' },
      { code: '05', nameAr: 'باتنة', nameFr: 'Batna' }, { code: '06', nameAr: 'بجاية', nameFr: 'Béjaïa' },
      { code: '07', nameAr: 'بسكرة', nameFr: 'Biskra' }, { code: '08', nameAr: 'بشار', nameFr: 'Béchar' },
      { code: '09', nameAr: 'البليدة', nameFr: 'Blida' }, { code: '10', nameAr: 'البويرة', nameFr: 'Bouira' },
      { code: '11', nameAr: 'تمنراست', nameFr: 'Tamanrasset' }, { code: '12', nameAr: 'تبسة', nameFr: 'Tébessa' },
      { code: '13', nameAr: 'تلمسان', nameFr: 'Tlemcen' }, { code: '14', nameAr: 'تيارت', nameFr: 'Tiaret' },
      { code: '15', nameAr: 'تيزي وزو', nameFr: 'Tizi Ouzou' }, { code: '16', nameAr: 'الجزائر', nameFr: 'Alger' },
      { code: '17', nameAr: 'الجلفة', nameFr: 'Djelfa' }, { code: '18', nameAr: 'جيجل', nameFr: 'Jijel' },
      { code: '19', nameAr: 'سطيف', nameFr: 'Sétif' }, { code: '20', nameAr: 'سعيدة', nameFr: 'Saïda' },
      { code: '21', nameAr: 'سكيكدة', nameFr: 'Skikda' }, { code: '22', nameAr: 'سيدي بلعباس', nameFr: 'Sidi Bel Abbès' },
      { code: '23', nameAr: 'عنابة', nameFr: 'Annaba' }, { code: '24', nameAr: 'قالمة', nameFr: 'Guelma' },
      { code: '25', nameAr: 'قسنطينة', nameFr: 'Constantine' }, { code: '26', nameAr: 'المدية', nameFr: 'Médéa' },
      { code: '27', nameAr: 'مستغانم', nameFr: 'Mostaganem' }, { code: '28', nameAr: 'المسيلة', nameFr: "M'Sila" },
      { code: '29', nameAr: 'معسكر', nameFr: 'Mascara' }, { code: '30', nameAr: 'ورقلة', nameFr: 'Ouargla' },
      { code: '31', nameAr: 'وهران', nameFr: 'Oran' }, { code: '32', nameAr: 'البيض', nameFr: 'El Bayadh' },
      { code: '33', nameAr: 'إليزي', nameFr: 'Illizi' }, { code: '34', nameAr: 'برج بوعريريج', nameFr: 'Bordj Bou Arréridj' },
      { code: '35', nameAr: 'بومرداس', nameFr: 'Boumerdès' }, { code: '36', nameAr: 'الطارف', nameFr: 'El Tarf' },
      { code: '37', nameAr: 'تندوف', nameFr: 'Tindouf' }, { code: '38', nameAr: 'تيسمسيلت', nameFr: 'Tissemsilt' },
      { code: '39', nameAr: 'الوادي', nameFr: 'El Oued' }, { code: '40', nameAr: 'خنشلة', nameFr: 'Khenchela' },
      { code: '41', nameAr: 'سوق أهراس', nameFr: 'Souk Ahras' }, { code: '42', nameAr: 'تيبازة', nameFr: 'Tipaza' },
      { code: '43', nameAr: 'ميلة', nameFr: 'Mila' }, { code: '44', nameAr: 'عين الدفلى', nameFr: 'Aïn Defla' },
      { code: '45', nameAr: 'النعامة', nameFr: 'Naâma' }, { code: '46', nameAr: 'عين تموشنت', nameFr: 'Aïn Témouchent' },
      { code: '47', nameAr: 'غرداية', nameFr: 'Ghardaïa' }, { code: '48', nameAr: 'غليزان', nameFr: 'Relizane' },
      { code: '49', nameAr: 'تيميمون', nameFr: 'Timimoun' }, { code: '50', nameAr: 'برج باجي مختار', nameFr: 'Bordj Badji Mokhtar' },
      { code: '51', nameAr: 'أولاد جلال', nameFr: 'Ouled Djellal' }, { code: '52', nameAr: 'بني عباس', nameFr: 'Béni Abbès' },
      { code: '53', nameAr: 'عين صالح', nameFr: 'In Salah' }, { code: '54', nameAr: 'عين قزام', nameFr: 'In Guezzam' },
      { code: '55', nameAr: 'تقرت', nameFr: 'Touggourt' }, { code: '56', nameAr: 'جانت', nameFr: 'Djanet' },
      { code: '57', nameAr: 'المغير', nameFr: 'El Mghair' }, { code: '58', nameAr: 'المنيعة', nameFr: 'El Meniaa' },
    ]
    const deliveryCompaniesData = [
      { name: 'Yalidine Express', slug: 'yalidine', isActive: true },
      { name: 'Maystro Delivery', slug: 'maystro', isActive: true },
      { name: 'EcoTrans', slug: 'ecotrans', isActive: true },
      { name: 'ZR Express', slug: 'zr-express', isActive: true },
      { name: 'Nord et Ouest', slug: 'nord-ouest', isActive: true },
    ]
    const wilayasToInsert = wilayasData.map(w => ({ ...w, deliveryCost: WILAYA_DELIVERY_COSTS[w.code]?.cost.toString() ?? '500', deliveryDays: WILAYA_DELIVERY_COSTS[w.code]?.days ?? 3, isSouth: SOUTH_WILAYAS.includes(w.code) }))
    await db.insert(wilayas).values(wilayasToInsert)
    await db.insert(deliveryCompanies).values(deliveryCompaniesData)
    return wilayasToInsert as Wilaya[]
  }
}

export const deliveryService = new DeliveryService()
