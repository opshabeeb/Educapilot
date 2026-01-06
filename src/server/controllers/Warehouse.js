import Warehouse from "../modals/Warehouse.js";

export const createWarehouse = async (req, res) => {
  try {
    const { name, contact = {}, address = {}, isActive = true } = req.body;

    const warehouse = await Warehouse.create({
      name,
      contact,
      address,
      isActive,
    });

    return res.status(201).json({
      message: "Warehouse created successfully",
      data: warehouse,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};


export const fetchWarehouses=async(req,res)=>{
  try {
    const warehouses = await Warehouse.find();
    return res.status(200).json({
      message: "Warehouses fetched successfully",
      data: warehouses,
    });
  } catch (error) {
    return res.status(500).json({message:"server error"})
  }
}

export const updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, contact, address, isActive } = req.body;

    const warehouse = await Warehouse.findByIdAndUpdate(
      id,
      {
        ...(name !== undefined && { name }),
        ...(contact !== undefined && { contact }),
        ...(address !== undefined && { address }),
        ...(isActive !== undefined && { isActive }),
      },
      { new: true, runValidators: true }
    );

    if (!warehouse) {
      return res.status(404).json({ message: "Warehouse not found" });
    }

    return res.status(200).json({
      message: "Warehouse updated successfully",
      data: warehouse,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};


export const deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;

    const warehouse = await Warehouse.findByIdAndDelete(id);

    if (!warehouse) {
      return res.status(404).json({ message: "Warehouse not found" });
    }

    return res.status(200).json({
      message: "Warehouse deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};
