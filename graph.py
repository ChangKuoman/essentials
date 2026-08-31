import plotly.graph_objects as go

# 1. Define your labels (the "nodes")
# Note: Python uses 0-based indexing for these
# 0: Applied, 1: Rejected, 2: Ghosted, 3: Zoom Interview, 
# 4: Flyout, 5: Offer, 6: Declined, 7: Accepted, 8: Likely Rejected
label = ["Applied", "Rejected", "Ghosted", "Zoom Interview", 
         "Flyout", "Offer", "Declined", "Accepted", "Likely Rejected"]

# 2. Define the flows
# source: where the line starts
# target: where the line ends
# value: the thickness/number
source = [0, 0, 0, 3, 3, 4, 5, 5, 5] 
target = [1, 2, 3, 2, 4, 5, 6, 7, 8]
value  = [11, 75, 7, 2, 5, 3, 1, 1, 1]

# 3. Create the figure
fig = go.Figure(data=[go.Sankey(
    node = dict(
      pad = 15,
      thickness = 20,
      line = dict(color = "black", width = 0.5),
      label = label,
      color = "blue"
    ),
    link = dict(
      source = source,
      target = target,
      value = value
  ))])

fig.update_layout(title_text="Job Application Funnel", font_size=12)
fig.show()