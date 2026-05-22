import User from '../models/User.js';

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json(user);
    } else { 
      res.json({
        ...req.user,
        message: "User not found in DB. Showing mock auth data.",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      if (req.body.rollNumber !== undefined) {
        user.rollNumber = req.body.rollNumber;
      }
      
      if (req.body.notificationPrefs) {
        user.notificationPrefs = {
          ...user.notificationPrefs,
          ...req.body.notificationPrefs,
        };
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found in database. Create a real user to test updates.' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ name: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      if (req.body.role) {
        user.role = req.body.role;
      }
      if (req.body.boardOrConstituency !== undefined) {
        user.boardOrConstituency = req.body.boardOrConstituency;
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      if (typeof req.body.isActive === 'boolean') {
        user.isActive = req.body.isActive;
      } else {
        user.isActive = !user.isActive;
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
