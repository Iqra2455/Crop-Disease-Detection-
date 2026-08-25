import tensorflow as tf
from tensorflow.keras import layers, models

dataset_path = "../DATASET"

train_dataset = tf.keras.preprocessing.image_dataset_from_directory(
    dataset_path,
    validation_split=0.2,
    subset="training",
    seed=123,
    image_size=(224, 224),
    batch_size=32,           # Increased batch size
)

validation_dataset = tf.keras.preprocessing.image_dataset_from_directory(
    dataset_path,
    validation_split=0.2,
    subset="validation",
    seed=123,
    image_size=(224, 224),
    batch_size=32,
)

print("Class names:", train_dataset.class_names)

# Data Augmentation
data_augmentation = tf.keras.Sequential([
    layers.RandomFlip("horizontal_and_vertical"),
    layers.RandomRotation(0.2),
    layers.RandomZoom(0.2),
    layers.RandomContrast(0.2),
])

# Better Model
model = models.Sequential([
    data_augmentation,
    layers.Rescaling(1./255),
    layers.Conv2D(32, 3, activation='relu'),
    layers.MaxPooling2D(),
    layers.Conv2D(64, 3, activation='relu'),
    layers.MaxPooling2D(),
    layers.Conv2D(128, 3, activation='relu'),
    layers.MaxPooling2D(),
    layers.GlobalAveragePooling2D(),     # Much better than Flatten
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.5),
    layers.Dense(len(train_dataset.class_names), activation='softmax')
])

model.compile(optimizer='adam',
              loss='sparse_categorical_crossentropy',
              metrics=['accuracy'])

# Train for more epochs
history = model.fit(
    train_dataset, 
    validation_data=validation_dataset, 
    epochs=10,                    # At least 10
    verbose=1
)
print(train_dataset.class_names)

# Save
model.save("../saved_model/crop_disease_model.keras")
print("Model saved successfully ✅")

import pickle
with open("../saved_model/class_names.pkl", "wb") as f:
    pickle.dump(train_dataset.class_names, f)
print("Class names saved successfully ✅")