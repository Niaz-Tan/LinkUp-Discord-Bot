const {
  Events,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
} = require("discord.js");

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction) {
    // =======================
    // Slash Command
    // =======================
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName !== "mark") return;

      const presenter = interaction.options.getMember("presenter");

      const modal = new ModalBuilder()
        .setCustomId(`markModal_${presenter.id}`)
        .setTitle("📝 English Presentation Evaluation");

      const pronunciation = new TextInputBuilder()
        .setCustomId("pronunciation")
        .setLabel("Pronunciation (0-2)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const grammar = new TextInputBuilder()
        .setCustomId("grammar")
        .setLabel("Grammar (0-2)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const fluency = new TextInputBuilder()
        .setCustomId("fluency")
        .setLabel("Fluency (0-2)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const confidence = new TextInputBuilder()
        .setCustomId("confidence")
        .setLabel("Confidence (0-2)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const organization = new TextInputBuilder()
        .setCustomId("organization")
        .setLabel("Organization (0-2)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(pronunciation),
        new ActionRowBuilder().addComponents(grammar),
        new ActionRowBuilder().addComponents(fluency),
        new ActionRowBuilder().addComponents(confidence),
        new ActionRowBuilder().addComponents(organization),
      );

      return interaction.showModal(modal);
    }

    // =======================
    // Modal Submit
    // =======================
    if (interaction.isModalSubmit()) {
      if (!interaction.customId.startsWith("markModal_")) return;

      const presenterId = interaction.customId.split("_")[1];
      const presenter = await interaction.guild.members.fetch(presenterId);

      const pronunciation = Number(
        interaction.fields.getTextInputValue("pronunciation"),
      );

      const grammar = Number(interaction.fields.getTextInputValue("grammar"));

      const fluency = Number(interaction.fields.getTextInputValue("fluency"));

      const confidence = Number(
        interaction.fields.getTextInputValue("confidence"),
      );

      const organization = Number(
        interaction.fields.getTextInputValue("organization"),
      );

      const total =
        pronunciation + grammar + fluency + confidence + organization;

      // Helper to align table rows
      const row = (category, score) =>
        `│ ${category.padEnd(24)} │ ${score.padEnd(6)} │`;

      const table = [
        "┌──────────────────────────┬────────┐",
        "│ Category                 │ Score  │",
        "├──────────────────────────┼────────┤",
        row("Pronunciation", `${pronunciation} / 2`),
        row("Grammar", `${grammar} / 2`),
        row("Fluency", `${fluency} / 2`),
        row("Confidence", `${confidence} / 2`),
        row("Organization", `${organization} / 2`),
        "├──────────────────────────┼────────┤",
        row("TOTAL", `${total}/10`),
        "└──────────────────────────┴────────┘",
      ].join("\n");

      let result = "";
      let color = "#5865F2";

      if (total >= 9) {
        result = "🌟 Outstanding Presentation";
        color = "#57F287";
      } else if (total >= 8) {
        result = "✨ Excellent Presentation";
        color = "#FEE75C";
      } else if (total >= 7) {
        result = "👍 Good Presentation";
        color = "#FAA61A";
      } else if (total >= 5) {
        result = "📖 Needs Improvement";
        color = "#ED4245";
      } else {
        result = "💪 Keep Practicing";
        color = "#ED4245";
      }
      const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle("📝 English Presentation Evaluation")
        .setDescription(
          `## 👥 Evaluation Details

**👤 Presenter:** ${presenter.displayName}
**📝 Evaluator:** ${interaction.member.displayName}

━━━━━━━━━━━━━━━━━━━━━━━━━━

## 📋 Score Sheet

\`\`\`
${table}
\`\`\`

━━━━━━━━━━━━━━━━━━━━━━━━━━

## 🏆 Result

${result}`,
        )
        .setFooter({
          text: `Submitted by ${interaction.member.displayName}`,
          iconURL: interaction.member.displayAvatarURL(),
        })
        .setTimestamp();

      const channel = await interaction.client.channels.fetch(
        process.env.RESULT_CHANNEL_ID,
      );

      await channel.send({ embeds: [embed] });

      await interaction.reply({
        content: "✅ Evaluation submitted successfully!",
        ephemeral: true,
      });
    }
  },
};
