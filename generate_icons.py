#!/usr/bin/env python3
"""Generate plugin icons for locked, unlocked and warning states"""
from PIL import Image, ImageDraw

def create_icon(size, filename, icon_type):
    if icon_type == 'warning':
        # Orange triangle for warning
        color = (255, 152, 0, 255)  # Orange
    elif icon_type == 'locked':
        color = (128, 128, 128, 255)  # Gray
    else:
        color = (76, 175, 80, 255)  # Green

    img = Image.new('RGBA', (size, size), color)
    draw = ImageDraw.Draw(img)

    margin = size // 4
    width = max(1, size // 16)

    if icon_type == 'locked':
        # Draw lock shape
        body_top = margin + size // 5
        body_bottom = size - margin
        body_left = margin
        body_right = size - margin

        # Lock body (rectangle)
        draw.rectangle([body_left, body_top, body_right, body_bottom], fill='white')

        # Lock shackle (arc)
        shackle_top = margin
        shackle_bottom = body_top
        shackle_left = margin + size // 5
        shackle_right = size - margin - size // 5

        draw.arc([shackle_left, shackle_top, shackle_right, shackle_bottom + size // 5],
                 180, 0, fill='white', width=width)
    elif icon_type == 'unlocked':
        # Draw checkmark for unlocked
        points = [
            (margin, size // 2),
            (size // 3, size - margin),
            (size - margin, margin)
        ]
        draw.line([points[0], points[1]], fill='white', width=max(2, size // 6))
        draw.line([points[1], points[2]], fill='white', width=max(2, size // 6))
    else:
        # Draw triangle for warning
        points = [
            (size // 2, margin),  # Top center
            (size - margin, size - margin),  # Bottom right
            (margin, size - margin)  # Bottom left
        ]
        draw.polygon(points, fill='white')

    img.save(filename)
    print(f"Created {filename}")

# Create locked icons (gray)
for size, filename in [(16, 'icons/icon16.png'), (48, 'icons/icon48.png'), (128, 'icons/icon128.png')]:
    create_icon(size, filename, 'locked')

# Create unlocked icons (green)
for size, filename in [(16, 'icons/icon16_unlocked.png'), (48, 'icons/icon48_unlocked.png'), (128, 'icons/icon128_unlocked.png')]:
    create_icon(size, filename, 'unlocked')

# Create warning icons (orange triangle)
for size, filename in [(16, 'icons/icon16_warning.png'), (48, 'icons/icon48_warning.png'), (128, 'icons/icon128_warning.png')]:
    create_icon(size, filename, 'warning')

print("All icons created!")
