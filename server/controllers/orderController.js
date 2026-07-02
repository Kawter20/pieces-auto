import { Order, Cart, Part } from "../models/index.js";

const SHIPPING_FEES = { domicile: 500, retrait_atelier: 0 };
const ORDER_STATUS_TRANSITIONS = {
  en_attente:     ["en_preparation", "expediee", "livree", "annulee"],
  en_preparation: ["expediee", "livree", "annulee"],
  expediee:       ["livree", "annulee"],
  livree:         [],
  annulee:        [],
};

export const createOrder = async (req, res) => {
  try {
    const { paymentMethod, deliveryType, deliveryAddress } = req.body;
    if (!paymentMethod || !["cash","baridimob"].includes(paymentMethod)) return res.status(400).json({ message: 'paymentMethod requis : "cash" ou "baridimob".' });
    if (!deliveryType || !["domicile","retrait_atelier"].includes(deliveryType)) return res.status(400).json({ message: 'deliveryType requis : "domicile" ou "retrait_atelier".' });
    if (deliveryType === "domicile" && !deliveryAddress?.wilaya) return res.status(400).json({ message: "deliveryAddress.wilaya requis." });

    const cart = await Cart.findOne({ user: req.user.id }).populate("items.part");
    if (!cart || cart.items.length === 0) return res.status(400).json({ message: "Le panier est vide." });

    const stockErrors = [];
    for (const item of cart.items) {
      if (!item.part || item.part.availability === "rupture" || item.quantity > item.part.stock)
        stockErrors.push(`"${item.part?.name}" : stock ${item.part?.stock}, demandé ${item.quantity}`);
    }
    if (stockErrors.length) return res.status(400).json({ message: "Stock insuffisant.", errors: stockErrors });

    const orderItems = cart.items.map((item) => ({
      part:      item.part._id,
      reference: item.part.reference,
      name:      item.part.name,
      price:     item.part.price,
      quantity:  item.quantity,
    }));

    const subtotal    = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingFee = SHIPPING_FEES[deliveryType] ?? 0;
    const total       = subtotal + shippingFee;

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      subtotal,
      shippingFee,
      discount: 0,
      total,
      paymentMethod,
      deliveryType,
      deliveryAddress: deliveryType === "domicile" ? deliveryAddress : {},
      clientInfo: req.body.clientInfo || {},
    });

    // ── Décrémenter le stock et mettre en rupture si stock = 0 ──
    await Promise.all(cart.items.map(async (item) => {
      const updatedPart = await Part.findByIdAndUpdate(
        item.part._id,
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (updatedPart && updatedPart.stock <= 0) {
        await Part.findByIdAndUpdate(item.part._id, {
          stock:        0,
          availability: "rupture",
        });
      }
    }));

    await Cart.findByIdAndDelete(cart._id);
    await order.populate("user", "firstName lastName email phone");
    return res.status(201).json({ message: "Commande créée.", order });
  } catch (error) {
    console.error("[createOrder]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find({ user: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Order.countDocuments({ user: req.user.id }),
    ]);
    return res.status(200).json({ orders, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) { return res.status(500).json({ message: "Erreur serveur." }); }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "firstName lastName email phone");
    if (!order) return res.status(404).json({ message: "Commande introuvable." });
    if (req.user.role !== "admin" && order.user._id.toString() !== req.user.id.toString()) return res.status(403).json({ message: "Accès refusé." });
    return res.status(200).json({ order });
  } catch (error) { return res.status(500).json({ message: "Erreur serveur." }); }
};

export const getAllOrders = async (req, res) => {
  try {
    const { status, paymentMethod, deliveryType, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status)        filter.status        = status;
    if (paymentMethod) filter.paymentMethod = paymentMethod;
    if (deliveryType)  filter.deliveryType  = deliveryType;
    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter).populate("user", "firstName lastName email phone").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Order.countDocuments(filter),
    ]);
    return res.status(200).json({ orders, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) { return res.status(500).json({ message: "Erreur serveur." }); }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: "Le champ status est requis." });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Commande introuvable." });
    const allowedNext = ORDER_STATUS_TRANSITIONS[order.status] ?? [];
    if (!allowedNext.includes(status)) return res.status(400).json({ message: `Transition invalide : "${order.status}" → "${status}". Autorisées : ${allowedNext.join(", ") || "aucune"}.` });
    order.status = status;
    if (status === "livree" && order.paymentMethod === "cash") order.paymentStatus = "paye";
    await order.save();
    return res.status(200).json({ message: `Statut mis à jour : "${status}".`, order });
  } catch (error) { return res.status(500).json({ message: "Erreur serveur." }); }
};