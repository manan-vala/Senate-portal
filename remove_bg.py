from PIL import Image

def remove_white_bg(image_path):
    img = Image.open(image_path).convert("RGBA")
    datas = img.getdata()

    newData = []
    for item in datas:
        # If the pixel is close to white, make it transparent
        # White is (255, 255, 255). We use a threshold > 240
        if item[0] > 240 and item[1] > 240 and item[2] > 240:
            newData.append((255, 255, 255, 0))
        else:
            newData.append(item)

    img.putdata(newData)
    img.save(image_path, "PNG")

if __name__ == "__main__":
    remove_white_bg('client/public/swc.png')
