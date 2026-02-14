import { Router, Response } from 'express';
import { ResponseFormatter } from '../../../utils/responseFormatter';
import { asyncHandler } from '../../../utils/controllerHelpers';
import { Location, SmsLocationsResponse } from '../shared/interface';

/**
 * Get all available locations for SMS alerts
 * Same locations data as frontend
 */
function getLocationOptions(): Location[] {
  const locations: Location[] = [
    {
      state: 'Maharashtra',
      cities: [
        'Pune', 'Mumbai', 'Nagpur', 'Aurangabad', 'Nashik',
        'Thane', 'Solapur', 'Kolhapur', 'Rahuri', 'Satara',
        'Sangli', 'Sindhudurg', 'Ratnagiri', 'Raigad', 'Jalgaon',
      ],
    },
    {
      state: 'Karnataka',
      cities: [
        'Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Belgaum',
        'Shimoga', 'Davanagere', 'Tumkur', 'Kolar', 'Chikmagalur',
      ],
    },
    {
      state: 'Tamil Nadu',
      cities: [
        'Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli',
        'Tirunelveli', 'Kanyakumari', 'Thanjavur', 'Erode', 'Vellore',
      ],
    },
    {
      state: 'Telangana',
      cities: [
        'Hyderabad', 'Warangal', 'Karimnagar', 'Khammam', 'Nizamabad',
        'Mahbubnagar', 'Adilabad', 'Medak', 'Nalgonda', 'Vikarabad',
      ],
    },
    {
      state: 'Andhra Pradesh',
      cities: [
        'Visakhapatnam', 'Vijayawada', 'Tirupati', 'Nellore', 'Pune',
        'Amaravati', 'Ongole', 'Tenali', 'Nidadavolu', 'Guntur',
      ],
    },
    {
      state: 'Gujarat',
      cities: [
        'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Jamnagar',
        'Bhavnagar', 'Anand', 'Gandhinagar', 'Vapi', 'Morbi',
      ],
    },
    {
      state: 'Rajasthan',
      cities: [
        'Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner',
        'Ajmer', 'Alwar', 'Bhilwara', 'Churu', 'Barmer',
      ],
    },
    {
      state: 'Uttar Pradesh',
      cities: [
        'Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Meerut',
        'Allahabad', 'Bareilly', 'Aligarh', 'Ghaziabad', 'Noida',
      ],
    },
    {
      state: 'Delhi',
      cities: [
        'New Delhi', 'Central Delhi', 'East Delhi', 'West Delhi',
        'North Delhi', 'South Delhi', 'Dwarka', 'Karol Bagh', 'Connaught Place',
      ],
    },
    {
      state: 'Haryana',
      cities: [
        'Faridabad', 'Gurgaon', 'Hisar', 'Rohtak', 'Yamunanagar',
        'Panipat', 'Ambala', 'Karnal', 'Jind', 'Sonipat',
      ],
    },
    {
      state: 'Punjab',
      cities: [
        'Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala',
        'Bathinda', 'Hoshiarpur', 'Sangrur', 'Barnala', 'Mansa',
      ],
    },
    {
      state: 'Himachal Pradesh',
      cities: [
        'Shimla', 'Solan', 'Mandi', 'Kangra', 'Bilaspur',
        'Chamba', 'Kinnaur', 'Lahaul', 'Spiti', 'Hamirpur',
      ],
    },
    {
      state: 'Jammu and Kashmir',
      cities: [
        'Srinagar', 'Jammu', 'Leh', 'Ladakh', 'Baramulla',
        'Anantnag', 'Samba', 'Kathua', 'Udhampur', 'Reasi',
      ],
    },
    {
      state: 'West Bengal',
      cities: [
        'Kolkata', 'Asansol', 'Siliguri', 'Durgapur', 'Kharagpur',
        'Burdwan', 'Darjeeling', 'Jalpaiguri', 'Cooch Behar', 'Bankura',
      ],
    },
    {
      state: 'Odisha',
      cities: [
        'Bhubaneswar', 'Cuttack', 'Rourkela', 'Sambalpur', 'Balasore',
        'Berhampur', 'Dhenkanal', 'Jeypore', 'Bargarh', 'Sundargarh',
      ],
    },
    {
      state: 'Jharkhand',
      cities: [
        'Ranchi', 'Dhanbad', 'Jamshedpur', 'Giridih', 'Hazaribagh',
        'East Singhbhum', 'West Singhbhum', 'Koderma', 'Deoghar', 'Bokaro',
      ],
    },
    {
      state: 'Chhattisgarh',
      cities: [
        'Raipur', 'Bilaspur', 'Durg', 'Rajnandgaon', 'Jagdalpur',
        'Korba', 'Raigarh', 'Dalli Rajhara', 'Mandir Hasaud', 'Bhilai',
      ],
    },
    {
      state: 'Madhya Pradesh',
      cities: [
        'Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain',
        'Sagar', 'Ratlam', 'Satna', 'Seoni', 'Betul',
      ],
    },
    {
      state: 'Kerala',
      cities: [
        'Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Alappuzha',
        'Pathanamthitta', 'Idukki', 'Wayanad', 'Kannur', 'Kasaragod',
      ],
    },
    {
      state: 'Goa',
      cities: [
        'Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda',
        'Sattari', 'Pernem', 'Bicholim', 'Sanguem', 'Quepem',
      ],
    },
    {
      state: 'Bihar',
      cities: [
        'Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga',
        'Arrah', 'Begusarai', 'Munger', 'Nalanda', 'Purnia',
      ],
    },
    {
      state: 'Assam',
      cities: [
        'Guwahati', 'Silchar', 'Dibrugarh', 'Nagaon', 'Barpeta',
        'Jorhat', 'Tinsukia', 'Karimganj', 'Kokrajhar', 'Sonitpur',
      ],
    },
    {
      state: 'Arunachal Pradesh',
      cities: [
        'Itanagar', 'Naharlagun', 'Pasighat', 'Tezu', 'Bomdila',
        'Ziro', 'Roing', 'Changlang', 'West Kameng', 'Lower Subansiri',
      ],
    },
    {
      state: 'Manipur',
      cities: [
        'Imphal', 'Imphal West', 'Imphal East', 'Bishnupur', 'Senapati',
        'Churachandpur', 'Ukhrul', 'Tamenglong', 'Kakching', 'Thoubal',
      ],
    },
    {
      state: 'Meghalaya',
      cities: [
        'Shillong', 'Tura', 'Jowai', 'Nongstoin', 'ReSubai',
        'Cherrapunji', 'Mawkyrwat', 'Mylliem', 'Mairang', 'Khliehriat',
      ],
    },
    {
      state: 'Mizoram',
      cities: [
        'Aizawl', 'Lunglei', 'Saiha', 'Champhai', 'Kolasib',
        'Lawngtlai', 'Serchhip', 'Mamit', 'Aizawl West', 'Aizawl East',
      ],
    },
    {
      state: 'Nagaland',
      cities: [
        'Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Lumami',
        'Wokha', 'Zunheboto', 'Longleng', 'Kiphire', 'Mon',
      ],
    },
    {
      state: 'Sikkim',
      cities: [
        'Gangtok', 'Gyalshing', 'Mangan', 'Namchi', 'Yuksom',
        'Pelling', 'Ravangla', 'Kaltuk', 'Rabdentse', 'Legship',
      ],
    },
    {
      state: 'Tripura',
      cities: [
        'Agartala', 'Udaipur', 'Dharmanagar', 'Ambassa', 'Kailasahar',
        'Belonia', 'Santirbazar', 'Teliamura', 'Jirania', 'Khowai',
      ],
    },
    {
      state: 'Uttarakhand',
      cities: [
        'Dehradun', 'Haridwar', 'Rishikesh', 'Nainital', 'Almora',
        'Pithoragarh', 'Bageshwar', 'Champawat', 'Pauri', 'Garhwal',
      ],
    },
    {
      state: 'Andaman and Nicobar Islands',
      cities: [
        'Port Blair', 'Andaman', 'Nicobar', 'Car Nicobar', 'Great Nicobar',
        'Little Andaman', 'North Andaman', 'Middle Andaman', 'South Andaman', 'Baratang',
      ],
    },
    {
      state: 'Chandigarh',
      cities: ['Chandigarh', 'Sector 17', 'Sector 22', 'Sector 35', 'Mohali'],
    },
    {
      state: 'Dadra and Nagar Haveli',
      cities: ['Silvassa', 'Dadra', 'Nagar Haveli', 'Khanvel', 'Masat'],
    },
    {
      state: 'Daman and Diu',
      cities: ['Daman', 'Diu', 'Nani Daman', 'Moti Daman', 'Jampore'],
    },
    {
      state: 'Lakshadweep',
      cities: ['Kavaratti', 'Agatti', 'Minicoy', 'Androth', 'Amini'],
    },
    {
      state: 'Puducherry',
      cities: ['Puducherry', 'Yanam', 'Mahe', 'Karaikal', 'Ariyankuppam', 'Villianur', 'Lawspet'],
    },
  ];

  return locations;
}

const handler = asyncHandler(async (req: any, res: Response) => {
  try {
    const locations = getLocationOptions();

    const response: SmsLocationsResponse = {
      success: true,
      locations,
      message: 'Locations retrieved successfully',
    };

    ResponseFormatter.success(res, response, 'Locations loaded');
  } catch (error) {
    console.error('Get locations error:', error);
    ResponseFormatter.error(res, 'INTERNAL_SERVER_ERROR', 'Failed to get locations.', 500);
  }
});

const router = Router();

router.get('/', handler);

export default router;
