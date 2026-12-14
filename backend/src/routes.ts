import { Router, Request, Response } from 'express';
import prisma from './prisma';
import { suggestFormula, PIG_REQUIREMENTS, analyzeManualMix } from './feedLogic';
import multer from 'multer';
import path from 'path';

const router = Router();

// --- MULTER IMAGE UPLOAD CONFIGURATION ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Saves to backend/uploads folder
  },
  filename: (req, file, cb) => {
    cb(null, `image-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Helper to estimate pig weight and price accurately
async function calculateValuation(pig: any, marketPricePerKg: number = 350) {
  let estimatedWeight = 0;

  // 1. Try to get the most RECENT weight log for this pig
  const latestWeight = await prisma.weightLog.findFirst({
    where: { pigId: pig.id },
    orderBy: { date: 'desc' }
  });

  if (latestWeight) {
    // If we have a real weight, use it!
    estimatedWeight = latestWeight.weightKg;
  } else {
    // 2. If no weight log exists, estimate based on age (fallback)
    if (!pig.birthDate) return { estimatedWeight: 0, estimatedRevenue: 0, weightSource: 'Unknown', hasWithdrawal: false };
    
    const ageInDays = Math.floor((new Date().getTime() - new Date(pig.birthDate).getTime()) / (1000 * 3600 * 24));
    const ageInMonths = ageInDays / 30.44;

    if (ageInMonths <= 1) estimatedWeight = ageInDays * 0.25;
    else if (ageInMonths <= 3) estimatedWeight = 7.5 + ((ageInMonths - 1) * 30 * 0.5);
    else if (ageInMonths <= 6) estimatedWeight = 37.5 + ((ageInMonths - 3) * 30 * 0.7);
    else estimatedWeight = 100.5 + ((ageInMonths - 6) * 30 * 0.5);
  }

  // 3. Check Health Status (Is the pig currently under withdrawal?)
  const activeHealthRecord = await prisma.healthRecord.findFirst({
    where: { 
      pigId: pig.id,
      withdrawalDate: { gt: new Date() } // Withdrawal date is in the future
    }
  });

  const hasWithdrawal = !!activeHealthRecord;
  
  // If under withdrawal, we deduct 20% from the market price because it cannot be sold immediately
  const healthPenalty = hasWithdrawal ? 0.8 : 1.0; 
  const estimatedRevenue = estimatedWeight * marketPricePerKg * healthPenalty;

  return { 
    estimatedWeight: Math.round(estimatedWeight), 
    estimatedRevenue: Math.round(estimatedRevenue),
    hasWithdrawal,
    weightSource: latestWeight ? 'Actual Scale' : 'Age Estimate'
  };
}

// ==========================================
// PIG ROUTES
// ==========================================

// 1. Create a new Pig
router.post('/pigs', async (req: Request, res: Response) => {
  try {
    const { 
      tagNumber, origin, breed, gender, birthDate, 
      purchaseMonths, isServed, originFarm, litterId, penLocation 
    } = req.body;

    if (!tagNumber || !origin || !breed || !gender || !birthDate) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newPig = await prisma.pig.create({
      data: {
        tagNumber: String(tagNumber),
        origin: String(origin),
        breed: String(breed),
        gender: String(gender),
        birthDate: new Date(birthDate),
        purchaseMonths: purchaseMonths ? Number(purchaseMonths) : null,
        isServed: isServed === 'true' || isServed === true,
        originFarm: originFarm ? String(originFarm) : null,
        litterId: litterId ? String(litterId) : null,
        penLocation: penLocation ? String(penLocation) : null,
      },
    });
    
    return res.status(201).json({ message: "Pig created!", pig: newPig });
  } catch (error: any) {
    console.error("PIG ERROR:", error);
    return res.status(500).json({ error: error.message || "Failed to create pig" });
  }
});

// 2. Get all Pigs (Updated with Accurate Valuation)
router.get('/pigs', async (req: Request, res: Response) => {
  try {
    const marketPrice = Number(req.query.marketPrice) || 350; 
    const pigs = await prisma.pig.findMany({
      orderBy: { createdAt: 'desc' }
    });
    
    // Use Promise.all to calculate valuation for each pig asynchronously
    const pigsWithValuation = await Promise.all(pigs.map(async (pig: any) => ({
      ...pig,
      valuation: await calculateValuation(pig, marketPrice)
    })));

    return res.status(200).json(pigsWithValuation);
  } catch (error) {
    console.error("VALUATION ERROR:", error);
    return res.status(500).json({ error: "Failed to fetch pigs" });
  }
});

// 3. Update a Pig's Details (Edit)
router.put('/pigs/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { 
      tagNumber, breed, gender, birthDate, 
      purchaseMonths, originFarm, breedingDate, breedingStatus, targetSellingDate 
    } = req.body;

    const updatedPig = await prisma.pig.update({
      where: { id: String(id) },
      data: {
        tagNumber: String(tagNumber),
        breed: String(breed),
        gender: String(gender),
        birthDate: new Date(birthDate),
        purchaseMonths: purchaseMonths ? Number(purchaseMonths) : null,
        originFarm: originFarm ? String(originFarm) : null,
        breedingDate: breedingDate ? new Date(breedingDate) : null,
        breedingStatus: breedingStatus ? String(breedingStatus) : "OPEN",
        targetSellingDate: targetSellingDate ? new Date(targetSellingDate) : null,
        isServed: breedingStatus === 'SERVED' || breedingStatus === 'PREGNANT',
      },
    });

    return res.status(200).json({ message: "Pig updated!", pig: updatedPig });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update pig." });
  }
});

// 4. Update Pig Status (e.g., Sold or Deceased)
router.put('/pigs/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    if (!status) return res.status(400).json({ error: "Status is required." });

    const updatedPig = await prisma.pig.update({
      where: { id: String(id) },
      data: { status: String(status) }
    });
    return res.status(200).json({ message: "Status updated", pig: updatedPig });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update status." });
  }
});

// 5. Update Sow Breeding Status (Served or Pregnant)
router.put('/pigs/:id/breed', async (req: Request, res: Response) => {
  try {
    const { breedingDate, breedingStatus } = req.body;
    const { id } = req.params;

    const updatedPig = await prisma.pig.update({
      where: { id: String(id) },
      data: { 
        breedingDate: breedingDate ? new Date(breedingDate) : null,
        breedingStatus: String(breedingStatus),
        isServed: breedingStatus === 'SERVED' || breedingStatus === 'PREGNANT'
      }
    });
    return res.status(200).json({ message: "Breeding status updated", pig: updatedPig });
  } catch (error: any) {
    console.error("BREED ERROR:", error);
    return res.status(500).json({ error: "Failed to update breeding status." });
  }
});

// 6. Mark a Pig for Sale & Upload Image (STRICT IMAGE REQUIREMENT)
router.put('/pigs/:id/sale', upload.single('image'), async (req: Request, res: Response) => {
  try {
    const { isForSale, price } = req.body;
    const { id } = req.params;

    // @ts-ignore
    if (!req.file) {
      return res.status(400).json({ error: "An image is required to list a pig for sale." });
    }

    // @ts-ignore
    const imageUrl = `/uploads/${req.file.filename}`;

    const updatedPig = await prisma.pig.update({
      where: { id: String(id) },
      data: { 
        // @ts-ignore
        isForSale: isForSale === true || isForSale === 'true', 
        price: price ? Number(price) : null,
        imageUrl: imageUrl
      }
    });

    return res.status(200).json({ message: "Sale status updated", pig: updatedPig });
  } catch (error) {
    console.error("SALE ERROR:", error);
    return res.status(500).json({ error: "Failed to update sale status." });
  }
});

// 7. Update a Pig's Pen Location
router.put('/pigs/:id/pen', async (req: Request, res: Response) => {
  try {
    const { penLocation } = req.body;
    const { id } = req.params;

    const updatedPig = await prisma.pig.update({
      where: { id: String(id) },
      data: { penLocation: penLocation ? String(penLocation) : null }
    });

    return res.status(200).json({ message: "Pen updated", pig: updatedPig });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update pen." });
  }
});

// ==========================================
// LITTER ROUTES
// ==========================================

// 8. Create a new Litter
router.post('/litters', async (req: Request, res: Response) => {
  try {
    const { birthDate, litterSize, preweaningDeaths, motherBreed, fatherBreed, motherPigId } = req.body;
    
    const newLitter = await prisma.litter.create({
      data: {
        birthDate: new Date(birthDate),
        litterSize: Number(litterSize),
        preweaningDeaths: preweaningDeaths ? Number(preweaningDeaths) : 0, 
        motherBreed: String(motherBreed),
        fatherBreed: String(fatherBreed),
        motherPigId: String(motherPigId),
      },
    });
    return res.status(201).json({ message: "Litter created!", litter: newLitter });
  } catch (error: any) {
    console.error("LITTER ERROR:", error);
    return res.status(500).json({ error: "Failed to create litter" });
  }
});

// 9. Get all Litters
router.get('/litters', async (req: Request, res: Response) => {
  try {
    const litters = await prisma.litter.findMany({
      orderBy: { birthDate: 'desc' }
    });
    return res.status(200).json(litters);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch litters" });
  }
});

// 10. Update a Litter (Edit)
router.put('/litters/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { litterSize, preweaningDeaths, motherBreed, fatherBreed } = req.body;

    const updatedLitter = await prisma.litter.update({
      where: { id: String(id) },
      data: {
        litterSize: Number(litterSize),
        preweaningDeaths: preweaningDeaths ? Number(preweaningDeaths) : 0,
        motherBreed: motherBreed ? String(motherBreed) : undefined,
        fatherBreed: fatherBreed ? String(fatherBreed) : undefined,
      },
    });
    return res.status(200).json({ message: "Litter updated!", litter: updatedLitter });
  } catch (error) {
    console.error("UPDATE LITTER ERROR:", error);
    return res.status(500).json({ error: "Failed to update litter." });
  }
});

// 11. Delete a Litter
router.delete('/litters/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    await prisma.pig.updateMany({
      where: { litterId: String(id) },
      data: { litterId: null }
    });
    
    await prisma.litter.delete({ where: { id: String(id) } });
    return res.status(200).json({ message: "Litter deleted successfully." });
  } catch (error) {
    console.error("DELETE LITTER ERROR:", error);
    return res.status(500).json({ error: "Failed to delete litter." });
  }
});

// ==========================================
// WEIGHT & FEEDING ROUTES
// ==========================================

// 12. Log a new weight
router.post('/weights', async (req: Request, res: Response) => {
  try {
    const { date, weightKg, feedRation, pigId } = req.body;
    
    const newLog = await prisma.weightLog.create({
      data: {
        date: new Date(date),
        weightKg: Number(weightKg),
        feedRation: feedRation ? String(feedRation) : null,
        pigId: pigId ? String(pigId) : null,
      },
    });
    return res.status(201).json({ message: "Weight logged!", log: newLog });
  } catch (error: any) {
    console.error("WEIGHT ERROR:", error);
    return res.status(500).json({ error: "Failed to log weight" });
  }
});

// 13. Get all weight logs
router.get('/weights', async (req: Request, res: Response) => {
  try {
    const logs = await prisma.weightLog.findMany({
      orderBy: { date: 'desc' },
      include: { pig: true }
    });
    return res.status(200).json(logs);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch weight logs" });
  }
});

// 14. Update a Weight Log (Edit)
router.put('/weights/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date, weightKg, feedRation } = req.body;

    const updatedLog = await prisma.weightLog.update({
      where: { id: String(id) },
      data: {
        date: new Date(date),
        weightKg: Number(weightKg),
        feedRation: feedRation ? String(feedRation) : null,
      },
    });

    return res.status(200).json({ message: "Weight log updated!", log: updatedLog });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update weight log." });
  }
});

// 15. Delete a Weight Log (Remove)
router.delete('/weights/:id', async (req: Request, res: Response) => {
  try {
    await prisma.weightLog.delete({ where: { id: String(req.params.id) } });
    return res.status(200).json({ message: "Weight log deleted." });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete weight log." });
  }
});

// ==========================================
// FEED FORMULATION ROUTES
// ==========================================

// 16. Suggest a Formula
router.post('/suggest-formula', (req: Request, res: Response) => {
  try {
    const { stage } = req.body;
    if (!PIG_REQUIREMENTS[stage as keyof typeof PIG_REQUIREMENTS]) {
      return res.status(400).json({ error: "Invalid pig stage." });
    }
    const result = suggestFormula(stage);
    return res.status(200).json(result);
  } catch (error) {
    console.error("SUGGEST FORMULA ERROR:", error);
    return res.status(500).json({ error: "Failed to suggest formula." });
  }
});

// 17. Analyze Manual Mix
router.post('/analyze-mix', (req: Request, res: Response) => {
  try {
    const { pigAge, numPigs, ingredients } = req.body;
    if (!ingredients || !Array.isArray(ingredients) || pigAge === undefined || numPigs === undefined) {
      return res.status(400).json({ error: "Invalid data provided. Need age, numPigs, and ingredients." });
    }
    const result = analyzeManualMix(Number(pigAge), Number(numPigs), ingredients);
    return res.status(200).json(result);
  } catch (error) {
    console.error("ANALYZE MIX ERROR:", error);
    return res.status(500).json({ error: "Failed to analyze mix." });
  }
});

// ==========================================
// FINANCE ROUTES
// ==========================================

// 18. Add a new Transaction
router.post('/transactions', async (req: Request, res: Response) => {
  try {
    const { date, type, category, amount, description } = req.body;
    if (!type || !category || !amount) return res.status(400).json({ error: "Missing required fields." });

    const newTransaction = await prisma.transaction.create({
      data: {
        date: new Date(date),
        type: String(type),
        category: String(category),
        amount: Number(amount),
        description: description ? String(description) : null,
      },
    });
    return res.status(201).json({ message: "Transaction saved!", transaction: newTransaction });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to save transaction." });
  }
});

// 19. Update a Transaction
router.put('/transactions/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date, type, category, amount, description } = req.body;

    const updatedTransaction = await prisma.transaction.update({
      where: { id: String(id) },
      data: {
        date: new Date(date),
        type: String(type),
        category: String(category),
        amount: Number(amount),
        description: description ? String(description) : null,
      },
    });
    return res.status(200).json({ message: "Transaction updated!", transaction: updatedTransaction });
  } catch (error) {
    console.error("UPDATE TRANSACTION ERROR:", error);
    return res.status(500).json({ error: "Failed to update transaction." });
  }
});

// 20. Get all Transactions
router.get('/transactions', async (req: Request, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      orderBy: { date: 'desc' }
    });
    return res.status(200).json(transactions);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch transactions." });
  }
});

// 21. Delete a Transaction
router.delete('/transactions/:id', async (req: Request, res: Response) => {
  try {
    await prisma.transaction.delete({ where: { id: String(req.params.id) } });
    return res.status(200).json({ message: "Transaction deleted." });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete transaction." });
  }
});

// ==========================================
// BOOKING ROUTES
// ==========================================

// 22. Create a Booking
router.post('/bookings', async (req: Request, res: Response) => {
  try {
    const { customerName, customerPhone, pigId } = req.body;

    const existingBooking = await prisma.booking.findFirst({
      where: { pigId: String(pigId), status: 'PENDING' }
    });

    if (existingBooking) {
      return res.status(400).json({ error: "This pig is already booked by someone else." });
    }

    const newBooking = await prisma.booking.create({
      data: {
        customerName: String(customerName),
        customerPhone: String(customerPhone),
        pigId: String(pigId),
      },
    });
    return res.status(201).json({ message: "Booking request sent!", booking: newBooking });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to create booking." });
  }
});

// 23. Get all Bookings
router.get('/bookings', async (req: Request, res: Response) => {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { date: 'desc' },
      include: { pig: true }
    });
    return res.status(200).json(bookings);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch bookings." });
  }
});

// 24. Update Booking Status
router.put('/bookings/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const updatedBooking = await prisma.booking.update({
      where: { id: String(req.params.id) },
      data: { status: String(status) }
    });
    return res.status(200).json({ message: "Booking status updated", booking: updatedBooking });
  } catch (error) {
    return res.status(500).json({ error: "Failed to update booking." });
  }
});

// 25. Login Route
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email: String(email) } });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    return res.status(200).json({ 
      message: "Login successful", 
      user: { id: user.id, name: user.name, email: user.email, role: user.role } 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Login failed." });
  }
});

// ==========================================
// HEALTH & MEDICATION ROUTES
// ==========================================

// 26. Log a Health Record
router.post('/health', async (req: Request, res: Response) => {
  try {
    const { date, type, medication, dosage, notes, withdrawalDate, pigId, pen } = req.body;

    const newRecord = await prisma.healthRecord.create({
      data: {
        date: new Date(date),
        type: String(type),
        medication: String(medication),
        dosage: String(dosage),
        notes: notes ? String(notes) : null,
        withdrawalDate: withdrawalDate ? new Date(withdrawalDate) : null,
        pigId: pigId ? String(pigId) : null,
        pen: pen ? String(pen) : null,
      },
    });
    return res.status(201).json({ message: "Health record saved!", record: newRecord });
  } catch (error) {
    console.error("HEALTH ERROR:", error);
    return res.status(500).json({ error: "Failed to save health record." });
  }
});

// 27. Get all Health Records
router.get('/health', async (req: Request, res: Response) => {
  try {
    const records = await prisma.healthRecord.findMany({
      orderBy: { date: 'desc' },
      include: { pig: true }
    });
    return res.status(200).json(records);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch health records." });
  }
});

// 28. Update a Health Record
router.put('/health/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date, type, medication, dosage, notes, withdrawalDate, pigId, pen } = req.body;

    const updated = await prisma.healthRecord.update({
      where: { id: String(id) },
      data: {
        date: new Date(date),
        type: String(type),
        medication: String(medication),
        dosage: String(dosage),
        notes: notes ? String(notes) : null,
        withdrawalDate: withdrawalDate ? new Date(withdrawalDate) : null,
        pigId: pigId ? String(pigId) : null,
        pen: pen ? String(pen) : null,
      },
    });

    return res.status(200).json({ message: "Health record updated!", record: updated });
  } catch (error) {
    console.error("UPDATE HEALTH ERROR:", error);
    return res.status(500).json({ error: "Failed to update health record." });
  }
});

// 29. Delete a Health Record
router.delete('/health/:id', async (req: Request, res: Response) => {
  try {
    await prisma.healthRecord.delete({ where: { id: String(req.params.id) } });
    return res.status(200).json({ message: "Health record deleted." });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete health record." });
  }
});

// ==========================================
// USER MANAGEMENT ROUTES
// ==========================================

// 30. Create a new User (Worker)
router.post('/users', async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email: String(email) } });
    if (existingUser) {
      return res.status(400).json({ error: "A user with this email already exists." });
    }

    const newUser = await prisma.user.create({
      data: {
        name: String(name),
        email: String(email),
        password: String(password),
        role: String(role),
      },
    });
    return res.status(201).json({ message: "User created!", user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to create user." });
  }
});

// 31. Get all Users
router.get('/users', async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch users." });
  }
});

// 32. Delete a User
router.delete('/users/:id', async (req: Request, res: Response) => {
  try {
    await prisma.user.delete({ where: { id: String(req.params.id) } });
    return res.status(200).json({ message: "User deleted." });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete user." });
  }
});

// 33. Update the logged-in user's own email (and optionally password)
router.patch('/users/me', async (req: Request, res: Response) => {
  try {
    const { userId, newEmail, newPassword } = req.body;

    if (!userId && !newEmail) {
      return res.status(400).json({ error: "userId is required." });
    }

    // First, try to find the user by ID
    let currentUser = await prisma.user.findUnique({ where: { id: String(userId) } });
    
    // If not found by ID (e.g. browser has an old ID), try to find by email (if we are changing the email)
    if (!currentUser && newEmail) {
      currentUser = await prisma.user.findUnique({ where: { email: String(newEmail) } });
    }

    // If still no user, throw a clear error
    if (!currentUser) {
      return res.status(404).json({ error: "User account not found. Please log out and log back in." });
    }

    if (!newEmail && !newPassword) {
      return res.status(400).json({ error: "Provide a new email or new password." });
    }

    // Check if the new email is already taken by SOMEONE ELSE
    if (newEmail && newEmail !== currentUser.email) {
      const existing = await prisma.user.findUnique({ where: { email: String(newEmail) } });
      if (existing) {
        return res.status(400).json({ error: "That email is already in use by another account." });
      }
    }

    const updated = await prisma.user.update({
      where: { id: currentUser.id }, // Use the verified ID from the database
      data: {
        ...(newEmail ? { email: String(newEmail) } : {}),
        ...(newPassword ? { password: String(newPassword) } : {}),
      },
    });

    return res.status(200).json({
      message: "Account updated.",
      user: { id: updated.id, name: updated.name, email: updated.email, role: updated.role },
    });
  } catch (error) {
    console.error("UPDATE ME ERROR:", error);
    return res.status(500).json({ error: "Failed to update account." });
  }
});
// ==========================================
// INVENTORY ROUTES
// ==========================================

// 34. Add Stock
router.post('/inventory/add', async (req: Request, res: Response) => {
  try {
    const { ingredient, quantityKg } = req.body;

    const existing = await prisma.inventory.findUnique({ where: { ingredient: String(ingredient) } });

    if (existing) {
      await prisma.inventory.update({
        where: { ingredient: String(ingredient) },
        data: { stockKg: existing.stockKg + Number(quantityKg) }
      });
    } else {
      await prisma.inventory.create({
        data: { ingredient: String(ingredient), stockKg: Number(quantityKg) }
      });
    }

    return res.status(200).json({ message: "Stock updated successfully." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update stock." });
  }
});

// 35. Deduct Stock
router.post('/inventory/deduct', async (req: Request, res: Response) => {
  try {
    const { ingredient, quantityKg } = req.body;

    const existing = await prisma.inventory.findUnique({ where: { ingredient: String(ingredient) } });

    if (!existing) {
      return res.status(404).json({ error: "Ingredient not found in inventory." });
    }

    if (existing.stockKg < Number(quantityKg)) {
      return res.status(400).json({ error: `Not enough ${ingredient}. Only ${existing.stockKg}kg left.` });
    }

    await prisma.inventory.update({
      where: { ingredient: String(ingredient) },
      data: { stockKg: existing.stockKg - Number(quantityKg) }
    });

    return res.status(200).json({ message: "Stock deducted." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to deduct stock." });
  }
});

// 36. Get all Inventory
router.get('/inventory', async (req: Request, res: Response) => {
  try {
    const inventory = await prisma.inventory.findMany({
      orderBy: { ingredient: 'asc' }
    });
    return res.status(200).json(inventory);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch inventory." });
  }
});

// 37. Get all unique ingredients
router.get('/ingredients', async (req: Request, res: Response) => {
  try {
    const standard = ["Maize", "Soya", "Pollard", "Groundnuts", "Fish Meal", "Macadamia"];
    
    const inventoryItems = await prisma.inventory.findMany({ select: { ingredient: true } });
    const invNames = inventoryItems.map(i => i.ingredient);
    
    const hiddenItems = await prisma.hiddenIngredient.findMany({ select: { name: true } });
    const hiddenNames = hiddenItems.map(i => i.name);
    
    const allIngredients = Array.from(new Set([...standard, ...invNames]))
      .filter(ing => !hiddenNames.includes(ing))
      .sort();
    
    return res.status(200).json(allIngredients);
  } catch (error) {
    console.error("INGREDIENTS ERROR:", error);
    return res.status(500).json({ error: "Failed to fetch ingredients." });
  }
});

// 38. Hide an Ingredient
router.post('/ingredients/hide', async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: "Ingredient name is required." });
    }

    await prisma.hiddenIngredient.upsert({
      where: { name: String(name) },
      update: {},
      create: { name: String(name) }
    });

    return res.status(200).json({ message: "Ingredient hidden permanently." });
  } catch (error) {
    console.error("HIDE INGREDIENT ERROR:", error);
    return res.status(500).json({ error: "Failed to hide ingredient." });
  }
});

export default router;